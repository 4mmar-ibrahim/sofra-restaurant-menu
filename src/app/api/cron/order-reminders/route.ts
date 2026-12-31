import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { sendOrderPushNotification } from "@/lib/push/server";

const TWO_MINUTES_MS = 2 * 60 * 1000;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const supabase = createServerClient();
  if (!supabase) {
    return NextResponse.json({ success: false, skipped: "supabase_not_configured" });
  }

  const cutoff = new Date(Date.now() - TWO_MINUTES_MS).toISOString();
  const { data: pendingOrders, error } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, table_number, total, created_at")
    .eq("status", "pending")
    .lte("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(10);

  if (error || !pendingOrders || pendingOrders.length === 0) {
    return NextResponse.json({ success: true, pendingCount: 0, sent: 0 });
  }

  const latest = pendingOrders[0];
  const label = pendingOrders.length === 1
    ? `تذكير: طلب ${latest.order_number} لم يُراجَع بعد!`
    : `تذكير: يوجد ${pendingOrders.length} طلبات جديدة في الانتظار!`;
  const detail = latest.table_number
    ? `طاولة ${latest.table_number} • ${latest.total} ج.م`
    : `${latest.customer_name || "عميل"} • ${latest.total} ج.م`;

  const result = await sendOrderPushNotification({
    title: label,
    body: detail,
    url: "/admin/orders",
    tag: `pending-reminder-${latest.id}`,
  });

  return NextResponse.json({
    success: true,
    pendingCount: pendingOrders.length,
    ...result,
  });
}
