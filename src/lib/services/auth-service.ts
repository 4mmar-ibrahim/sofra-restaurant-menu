import type { User } from "@supabase/supabase-js";
import type { AdminUser } from "@/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function toAdminUser(user: User): AdminUser {
  const email = user.email ?? "";
  return {
    id: user.id,
    name: typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : email,
    email,
    role: "owner",
    isActive: true,
    createdAt: user.created_at,
    lastLoginAt: user.last_sign_in_at,
  };
}

export async function loginWithCredentials(credentials: { email: string; password: string }) {
  const client = getSupabaseBrowserClient();
  if (!client) return { success: false, error: "اتصال Supabase غير مضبوط." };
  const { data, error } = await client.auth.signInWithPassword({
    email: credentials.email.trim(),
    password: credentials.password,
  });
  if (error || data.user?.app_metadata?.sofra_admin !== true) {
    if (data.session) await client.auth.signOut({ scope: "local" });
    return { success: false, error: "بيانات الدخول غير صحيحة أو الحساب لا يملك صلاحية الإدارة." };
  }
  return { success: true, user: toAdminUser(data.user) };
}

export async function loginWithPasswordOnly(password: string) {
  const client = getSupabaseBrowserClient();
  if (!client) return { success: false, error: "اتصال Supabase غير مضبوط." };

  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    error?: string;
    session?: { access_token: string; refresh_token: string };
  } | null;

  if (!res.ok || !payload?.success || !payload.session) {
    return {
      success: false,
      error: payload?.error || "كلمة المرور غير صحيحة.",
    };
  }

  const { data, error } = await client.auth.setSession(payload.session);
  if (error || !data.user || data.user.app_metadata?.sofra_admin !== true) {
    return {
      success: false,
      error: "تعذّر تفعيل جلسة الإدارة. حاول مرة أخرى.",
    };
  }

  return { success: true, user: toAdminUser(data.user) };
}

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;
  const { data: { session } } = await client.auth.getSession();
  if (!session) return null;
  const { data: { user } } = await client.auth.getUser();
  return user?.app_metadata?.sofra_admin === true ? toAdminUser(user) : null;
}

export async function logoutAdmin(): Promise<void> {
  const client = getSupabaseBrowserClient();
  if (!client) return;
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) throw error;
}

export async function changeAdminPassword(currentPassword: string, password: string, nonce?: string) {
  const client = getSupabaseBrowserClient();
  if (!client || !await getCurrentAdminUser()) return { error: "سجّل الدخول من جديد لتغيير كلمة المرور." };

  const { error } = await client.auth.updateUser({ current_password: currentPassword, password, nonce });
  if (!error) return {};
  switch (error.code) {
    case "invalid_credentials":
      return { error: "كلمة المرور الحالية غير صحيحة." };
    case "same_password":
      return { error: "اختار كلمة مرور مختلفة عن الحالية." };
    case "weak_password":
      return { error: "اختار كلمة مرور أقوى حسب متطلبات تسجيل الدخول." };
    case "reauthentication_needed":
    case "reauthentication_not_valid":
      return { needsCode: true, error: "الحساب محتاج رمز تأكيد. اطلب الرمز وأدخله هنا." };
    default:
      return { error: "تعذّر تغيير كلمة المرور. راجع البيانات وحاول مرة تانية." };
  }
}

export async function sendAdminPasswordCode() {
  const client = getSupabaseBrowserClient();
  if (!client || !await getCurrentAdminUser()) return false;
  const { error } = await client.auth.reauthenticate();
  return !error;
}
