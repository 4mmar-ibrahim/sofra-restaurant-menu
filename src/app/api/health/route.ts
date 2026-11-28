import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerClient } from "@/lib/supabase/server";

export async function GET() {
  const configured = isSupabaseConfigured();

  if (!configured) {
    return NextResponse.json({
      status: "pending_configuration",
      message: "Supabase credentials not yet provided in .env.local",
      database: "local_storage_fallback",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const supabase = createServerClient();
    if (!supabase) {
      return NextResponse.json({
        status: "error",
        message: "Failed to initialize Supabase server client",
      }, { status: 500 });
    }

    const { error } = await supabase.from("categories").select("id", { head: true }).limit(1);

    if (error) {
      return NextResponse.json({
        status: "connected_with_db_error",
        message: "Could not reach the catalog database.",
        hint: "Make sure you ran the SQL schema in supabase/schema.sql in your Supabase SQL Editor.",
      }, { status: 500 });
    }

    return NextResponse.json({
      status: "connected",
      message: "Successfully connected to Supabase PostgreSQL database!",
      database: "supabase_postgresql",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      status: "error",
      message: "Database health check failed.",
    }, { status: 500 });
  }
}
