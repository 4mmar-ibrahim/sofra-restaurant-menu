CREATE TABLE IF NOT EXISTS public.customer_notes (
  customer_id text PRIMARY KEY,
  notes text NOT NULL
);
ALTER TABLE public.customer_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin customer notes" ON public.customer_notes;
CREATE POLICY "Admin customer notes" ON public.customer_notes FOR ALL TO authenticated
  USING ((auth.jwt() -> 'app_metadata') @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK ((auth.jwt() -> 'app_metadata') @> '{"sofra_admin": true}'::jsonb);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_notes TO authenticated;

CREATE OR REPLACE FUNCTION public.sofra_export_data()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF NOT COALESCE((auth.jwt() -> 'app_metadata') @> '{"sofra_admin": true}'::jsonb, false) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  RETURN jsonb_build_object(
    'categories', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.categories t),
    'products', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.products t),
    'restaurant_tables', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.restaurant_tables t),
    'promotions', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.promotions t),
    'orders', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.orders t),
    'restaurant_settings', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.restaurant_settings t),
    'activity_logs', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.activity_logs t),
    'customer_notes', (SELECT COALESCE(jsonb_agg(t), '[]') FROM public.customer_notes t)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.sofra_replace_data(snapshot jsonb, confirmation text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  name text;
BEGIN
  IF NOT COALESCE((auth.jwt() -> 'app_metadata') @> '{"sofra_admin": true}'::jsonb, false) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  IF confirmation IS DISTINCT FROM 'REPLACE SOFRA DATA' THEN
    RAISE EXCEPTION 'Confirmation required' USING ERRCODE = '22023';
  END IF;
  FOREACH name IN ARRAY ARRAY['categories','products','restaurant_tables','promotions','orders','restaurant_settings','activity_logs','customer_notes'] LOOP
    IF jsonb_typeof(snapshot -> name) IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'Missing snapshot table: %', name USING ERRCODE = '22023';
    END IF;
  END LOOP;

  LOCK TABLE public.categories, public.products, public.restaurant_tables, public.promotions,
    public.orders, public.restaurant_settings, public.activity_logs, public.customer_notes IN SHARE ROW EXCLUSIVE MODE;
  DELETE FROM public.products;
  DELETE FROM public.categories;
  DELETE FROM public.restaurant_tables;
  DELETE FROM public.promotions;
  DELETE FROM public.orders;
  DELETE FROM public.restaurant_settings;
  DELETE FROM public.activity_logs;
  DELETE FROM public.customer_notes;

  INSERT INTO public.categories SELECT * FROM jsonb_populate_recordset(NULL::public.categories, snapshot -> 'categories');
  INSERT INTO public.products SELECT * FROM jsonb_populate_recordset(NULL::public.products, snapshot -> 'products');
  INSERT INTO public.restaurant_tables SELECT * FROM jsonb_populate_recordset(NULL::public.restaurant_tables, snapshot -> 'restaurant_tables');
  INSERT INTO public.promotions SELECT * FROM jsonb_populate_recordset(NULL::public.promotions, snapshot -> 'promotions');
  INSERT INTO public.orders SELECT * FROM jsonb_populate_recordset(NULL::public.orders, snapshot -> 'orders');
  INSERT INTO public.restaurant_settings SELECT * FROM jsonb_populate_recordset(NULL::public.restaurant_settings, snapshot -> 'restaurant_settings');
  INSERT INTO public.activity_logs SELECT * FROM jsonb_populate_recordset(NULL::public.activity_logs, snapshot -> 'activity_logs');
  INSERT INTO public.customer_notes SELECT * FROM jsonb_populate_recordset(NULL::public.customer_notes, snapshot -> 'customer_notes');
END;
$$;

REVOKE ALL ON FUNCTION public.sofra_export_data() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.sofra_replace_data(jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sofra_export_data() TO authenticated;
GRANT EXECUTE ON FUNCTION public.sofra_replace_data(jsonb, text) TO authenticated;
