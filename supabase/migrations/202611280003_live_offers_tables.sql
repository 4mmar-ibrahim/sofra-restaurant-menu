ALTER TABLE public.promotions ADD COLUMN IF NOT EXISTS menu_data jsonb;
ALTER TABLE public.restaurant_tables ADD COLUMN IF NOT EXISTS menu_data jsonb;
