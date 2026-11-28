import { NextResponse } from "next/server";
import { supabase as publicClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerClient, hasAdminAccess } from "@/lib/supabase/server";
import { getAllProducts } from "@/lib/services/product-service";

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = publicClient;
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && data) {
        return NextResponse.json({ success: true, source: "supabase", data });
      }
    }
  }

  const localProducts = await getAllProducts();
  return NextResponse.json({ success: true, source: "local", data: localProducts });
}

export async function POST(req: Request) {
  const supabase = createServerClient();
  if (!supabase || !(await hasAdminAccess(req, supabase))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  try {
    const body = await req.json();

    if (!body.nameAr || !body.basePrice) {
      return NextResponse.json(
        { success: false, error: "اسم الصنف والسعر الأساسي مطلوبان." },
        { status: 400 }
      );
    }

    const id = body.id || `prod-${Date.now()}`;
    const insertPayload = {
      id,
      category_id: body.categoryId || null,
      name_ar: body.nameAr,
      name_en: body.nameEn || body.nameAr,
      slug: body.slug || `prod-${Date.now()}`,
      description_ar: body.descriptionAr || null,
      description_en: body.descriptionEn || null,
      base_price: Number(body.basePrice),
      image_url: body.imageUrl || null,
      is_available: body.isAvailable ?? true,
      is_featured: body.isFeatured ?? false,
      preparation_time_minutes: Number(body.preparationTimeMinutes || 15),
      calories: body.calories ? Number(body.calories) : null,
      badges: body.badges || [],
      options: body.options || [],
      tags: body.tags || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("products")
      .insert(insertPayload)
      .select()
      .single();

    if (!error && data) {
      return NextResponse.json({ success: true, source: "supabase", data });
    }
    return NextResponse.json({ success: false, error: "Storage unavailable" }, { status: 503 });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 500 }
    );
  }
}
