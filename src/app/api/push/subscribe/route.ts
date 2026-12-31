import { z } from "zod";
import { NextResponse } from "next/server";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({
    p256dh: z.string().min(10).max(500),
    auth: z.string().min(8).max(500),
  }),
});

export async function POST(req: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(req, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const parsed = subscriptionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: "Invalid subscription" }, { status: 400 });
  }

  const { endpoint, keys } = parsed.data;
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" }
  );

  if (error) {
    return NextResponse.json(
      { success: false, error: "push_subscriptions table not ready" },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(req, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const body = z
    .object({ endpoint: z.string().url().max(2000) })
    .safeParse(await req.json().catch(() => null));

  if (!body.success) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  await supabase.from("push_subscriptions").delete().eq("endpoint", body.data.endpoint);
  return NextResponse.json({ success: true });
}
