import { z } from "zod";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/client";

const bodySchema = z.object({
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { success: false, error: "اتصال قاعدة البيانات غير مضبوط." },
      { status: 503 }
    );
  }

  const adminEmail = process.env.ADMIN_LOGIN_EMAIL?.trim();
  if (!adminEmail) {
    return NextResponse.json(
      {
        success: false,
        error: "يرجى إضافة المتغير ADMIN_LOGIN_EMAIL في إعدادات Vercel أولاً.",
      },
      { status: 503 }
    );
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "يرجى إدخال كلمة المرور." },
      { status: 400 }
    );
  }

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const { data, error } = await client.auth.signInWithPassword({
    email: adminEmail,
    password: parsed.data.password,
  });

  if (error || !data.session || data.user?.app_metadata?.sofra_admin !== true) {
    return NextResponse.json(
      { success: false, error: "كلمة المرور غير صحيحة." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    },
  });
}
