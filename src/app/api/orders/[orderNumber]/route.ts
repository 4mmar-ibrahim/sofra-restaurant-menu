import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";
import { canTransitionOrderStatus, getOrderByNumber, ORDER_STATUS_FLOW } from "@/lib/services/order-service";

interface RouteParams {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(_req: Request, { params }: RouteParams) {
  const { orderNumber } = await params;

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("orders")
        .select("order_number,status,updated_at")
        .eq("order_number", orderNumber.trim().toUpperCase())
        .maybeSingle();

      if (!error && data) {
        return NextResponse.json({ success: true, source: "supabase", data });
      }
    }
  }

  const localOrder = await getOrderByNumber(orderNumber);
  if (!localOrder) {
    return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, source: "local", data: { order_number: localOrder.orderNumber, status: localOrder.status, updated_at: localOrder.updatedAt } });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(request, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { orderNumber } = await params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (typeof status !== "string" || !Object.hasOwn(ORDER_STATUS_FLOW, status)) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const number = orderNumber.trim().toUpperCase();
  const { data: order, error } = await supabase
    .from("orders").select("status").eq("order_number", number).maybeSingle();
  if (error) return NextResponse.json({ success: false }, { status: 503 });
  if (!order) return NextResponse.json({ success: false }, { status: 404 });
  if (!canTransitionOrderStatus(order.status, body.status).allowed) {
    return NextResponse.json({ success: false }, { status: 409 });
  }

  const { data, error: updateError } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("order_number", number)
    .eq("status", order.status)
    .select("status,updated_at")
    .maybeSingle();
  if (updateError) return NextResponse.json({ success: false }, { status: 503 });
  if (!data) return NextResponse.json({ success: false }, { status: 409 });
  return NextResponse.json({ success: true, data });
}
