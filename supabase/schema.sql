-- ==============================================================================
-- SOFRA GOURMET RESTAURANT - PRODUCTION DATABASE SCHEMA (SUPABASE / POSTGRESQL)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_ar TEXT,
  description_en TEXT,
  icon TEXT DEFAULT 'UtensilsCrossed',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PRODUCTS / DISHES TABLE
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  slug TEXT NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  base_price NUMERIC(10,2) NOT NULL,
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  preparation_time_minutes INT DEFAULT 15,
  calories INT,
  badges JSONB DEFAULT '[]'::jsonb,
  options JSONB DEFAULT '[]'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RESTAURANT TABLES (QR CODE DINING)
CREATE TABLE IF NOT EXISTS restaurant_tables (
  id TEXT PRIMARY KEY,
  table_number TEXT NOT NULL UNIQUE,
  capacity INT DEFAULT 4,
  qr_code_url TEXT,
  status TEXT DEFAULT 'available', -- 'available', 'occupied', 'reserved'
  current_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PROMOTIONS / COUPONS TABLE
CREATE TABLE IF NOT EXISTS promotions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  discount_type TEXT NOT NULL DEFAULT 'percentage', -- 'percentage', 'fixed'
  discount_value NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  max_discount NUMERIC(10,2),
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  usage_limit INT,
  times_used INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ORDERS TABLE (SUPPORTS DINE-IN AND TAKEAWAY)
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'dine_in', -- 'dine_in', 'takeaway'
  table_number TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  customer_notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'
  payment_status TEXT NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'paid', 'refunded'
  payment_method TEXT NOT NULL DEFAULT 'cash', -- 'cash', 'card', 'online'
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax NUMERIC(10,2) NOT NULL DEFAULT 0,
  service_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  tip NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  coupon_code TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. RESTAURANT GENERAL SETTINGS
CREATE TABLE IF NOT EXISTS restaurant_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  name_ar TEXT DEFAULT 'مطعم سفرة الأصالة',
  name_en TEXT DEFAULT 'Sofra Gourmet Restaurant',
  tagline_ar TEXT DEFAULT 'أكل مصري ومشويات بلدي على أصولها',
  tagline_en TEXT DEFAULT 'Authentic Egyptian Cuisine & Charcoal Grills',
  phone TEXT DEFAULT '+20 100 123 4567',
  address_ar TEXT DEFAULT 'شارع التسعين الشمالي، التجمع الخامس، القاهرة، مصر',
  address_en TEXT DEFAULT 'North 90th Street, 5th Settlement, New Cairo, Egypt',
  vat_number TEXT DEFAULT '100-245-890',
  tax_rate NUMERIC(5,2) DEFAULT 14.0,
  service_fee_rate NUMERIC(5,2) DEFAULT 12.0,
  currency TEXT DEFAULT 'EGP',
  currency_symbol_ar TEXT DEFAULT 'ج.م',
  is_ordering_enabled BOOLEAN DEFAULT TRUE,
  welcome_message TEXT DEFAULT 'أهلاً بيك، مستنيين طلبك بكل حب',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. AUDIT ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Categories Policies
CREATE POLICY "Allow public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Allow admin all categories" ON categories FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- Products Policies
CREATE POLICY "Allow public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Allow admin all products" ON products FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- Restaurant Tables Policies
CREATE POLICY "Allow public read tables" ON restaurant_tables FOR SELECT USING (true);
CREATE POLICY "Allow admin all tables" ON restaurant_tables FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- Promotions Policies
CREATE POLICY "Allow public read active promotions" ON promotions FOR SELECT USING (is_active = true);
CREATE POLICY "Allow admin all promotions" ON promotions FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- Order access is handled by the application server.

-- Restaurant Settings Policies
CREATE POLICY "Allow public read settings" ON restaurant_settings FOR SELECT USING (true);
CREATE POLICY "Allow admin update settings" ON restaurant_settings FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- Activity Logs Policies
CREATE POLICY "Allow admin read activity logs" ON activity_logs FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

-- ==============================================================================
-- REALTIME SUBSCRIPTIONS
-- ==============================================================================
-- Enable Realtime replication for instant order sync to Kitchen / Admin Dashboard
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE orders;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'products'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE products;
  END IF;
END $$;

ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS menu_data jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS menu_data jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_visible boolean NOT NULL DEFAULT true;
ALTER TABLE public.restaurant_settings ADD COLUMN IF NOT EXISTS general_config jsonb;
ALTER TABLE public.restaurant_settings ADD COLUMN IF NOT EXISTS theme_config jsonb;
ALTER TABLE public.restaurant_settings ADD COLUMN IF NOT EXISTS receipt_config jsonb;

DROP POLICY IF EXISTS "Allow public read categories" ON public.categories;
CREATE POLICY "Allow public read categories" ON public.categories FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Allow public read products" ON public.products;
CREATE POLICY "Allow public read products" ON public.products FOR SELECT
  USING (is_visible AND EXISTS (SELECT 1 FROM public.categories WHERE id = products.category_id AND is_active = true));

ALTER TABLE public.promotions ADD COLUMN IF NOT EXISTS menu_data jsonb;
ALTER TABLE public.restaurant_tables ADD COLUMN IF NOT EXISTS menu_data jsonb;
