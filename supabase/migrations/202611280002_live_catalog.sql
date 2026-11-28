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
