import { NextResponse } from "next/server";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";
import { sendOrderPushNotification } from "@/lib/push/server";

export async function POST(req: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(req, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const result = await sendOrderPushNotification({
    title: "اختبار إشعارات الطلبات",
    body: "الإشعارات تعمل بنجاح حتى عند إغلاق الموقع!",
    url: "/admin/orders",
    tag: "test-notification",
  });

  return NextResponse.json({ success: true, ...result });
}
