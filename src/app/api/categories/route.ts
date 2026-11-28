import { NextResponse } from "next/server";
import { supabase as publicClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";
import { getAllCategories } from "@/lib/services/category-service";

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = publicClient;
    if (supabase) {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data) {
        return NextResponse.json({ success: true, source: "supabase", data });
      }
    }
  }

  const localCategories = await getAllCategories();
  return NextResponse.json({ success: true, source: "local", data: localCategories });
}

export async function POST(req: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(req, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  try {
    const body = await req.json();

    if (!body.nameAr) {
      return NextResponse.json(
        { success: false, error: "اسم القسم بالعربية مطلوب." },
        { status: 400 }
      );
    }

    const id = body.id || `cat-${Date.now()}`;
    const insertPayload = {
      id,
      name_ar: body.nameAr,
      name_en: body.nameEn || body.nameAr,
      slug: body.slug || `cat-${Date.now()}`,
      description_ar: body.descriptionAr || null,
      description_en: body.descriptionEn || null,
      icon: body.icon || "UtensilsCrossed",
      sort_order: Number(body.sortOrder || 0),
      is_active: body.isActive ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("categories")
      .insert(insertPayload)
      .select()
      .single();

    if (!error && data) {
      return NextResponse.json({ success: true, source: "supabase", data });
    }
    return NextResponse.json({ success: false, error: "Storage unavailable" }, { status: 503 });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to create category" },
      { status: 500 }
    );
  }
}
