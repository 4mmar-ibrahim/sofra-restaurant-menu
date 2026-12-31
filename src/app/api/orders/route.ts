import { z } from "zod";
import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";
import { createMockOrder, type CreateOrderPayload } from "@/lib/services/order-service";
import { sendOrderPushNotification } from "@/lib/push/server";

export async function GET(request: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(request, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, source: "supabase", data });
}

export async function POST(req: Request) {
  const amount = z.number().finite().nonnegative();
  const parsed = z.object({
    id: z.string().regex(/^ord-[a-f\d-]{36}$/).optional(),
    orderNumber: z.string().regex(/^ORD-[A-F\d]{12}$/).optional(),
    customerName: z.string().trim().max(120),
    customerPhone: z.string().max(30).optional(),
    type: z.enum(["dine_in", "takeaway", "delivery"]),
    tableNumber: z.string().max(30).optional(),
    notes: z.string().max(1000).optional(),
    paymentMethod: z.string().max(40).optional(),
    items: z.array(z.object({
      quantity: z.number().int().positive(),
      itemId: z.string().min(1),
      item: z.object({
        id: z.string().min(1),
        categoryId: z.string(),
        name: z.object({ ar: z.string(), en: z.string() }),
        price: amount,
        isAvailable: z.boolean(),
        orderIndex: z.number(),
      }).passthrough(),
      selectedModifiers: z.array(z.object({
        modifierId: z.string(),
        modifierName: z.string(),
        optionId: z.string(),
        optionName: z.string(),
        price: amount,
      })),
      itemTotal: amount,
    }).passthrough()).min(1).max(100),
    subtotal: amount,
    discount: amount.optional(),
    serviceFee: amount.optional(),
    tax: amount,
    total: amount,
  }).safeParse(await req.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "بيانات الطلب غير صالحة." },
      { status: 400 }
    );
  }

  const body = parsed.data as CreateOrderPayload;

  try {
    if (isSupabaseConfigured()) {
      const supabase = createServerClient();
      if (supabase) {
        const orderId = body.id ?? `ord-${crypto.randomUUID()}`;
        const orderNumber = body.orderNumber ?? `ORD-${orderId.slice(4).replaceAll("-", "").slice(0, 12).toUpperCase()}`;
        const now = new Date().toISOString();

        const insertPayload = {
          id: orderId,
          order_number: orderNumber,
          type: body.type,
          table_number: body.tableNumber || null,
          customer_name: body.customerName || "عميل سفرة",
          customer_phone: body.customerPhone || null,
          customer_notes: body.notes || null,
          status: "pending",
          payment_status: "pending",
          payment_method: body.paymentMethod || "كاش",
          subtotal: body.subtotal,
          discount: body.discount || 0,
          service_fee: body.serviceFee || 0,
          tax: body.tax || 0,
          total: body.total,
          items: body.items,
          created_at: now,
          updated_at: now,
        };

        const { data, error } = await supabase
          .from("orders")
          .insert(insertPayload)
          .select()
          .single();

        if (!error && data) {
          const tableText = body.tableNumber ? ` • طاولة ${body.tableNumber}` : "";
          const customerText = body.customerName || "عميل";
          await sendOrderPushNotification({
            title: `طلب جديد: ${orderNumber}`,
            body: `${customerText}${tableText} — ${body.total} ج.م`,
            url: "/admin/orders",
            tag: `order-${orderNumber}`,
          }).catch(() => {});
          return NextResponse.json({ success: true, source: "supabase", data });
        }
      }
      return NextResponse.json({ success: false, error: "Order storage unavailable" }, { status: 503 });
    }

    // Fallback to local service creation
    const localOrder = await createMockOrder(body);
    return NextResponse.json({ success: true, source: "local", data: localOrder });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to process order" },
      { status: 500 }
    );
  }
}
