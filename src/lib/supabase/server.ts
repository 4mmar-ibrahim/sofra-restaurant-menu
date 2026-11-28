import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./client";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServerKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Creates a server-side Supabase client using the Service Role Key (admin privileges)
 * or falls back to Anon Key.
 */
export function createServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const key = supabaseServerKey || supabasePublicKey;
  if (!key) return null;

  return createClient(supabaseUrl!, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function hasAdminAccess(request: Request, client: SupabaseClient): Promise<boolean> {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return false;

  const { data: { user } } = await client.auth.getUser(token);
  return user?.app_metadata?.sofra_admin === true;
}
