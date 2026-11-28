-- Customer order creation and status lookup go through the application server.
DROP POLICY IF EXISTS "Allow public insert order" ON public.orders;
DROP POLICY IF EXISTS "Allow public read own order" ON public.orders;
DROP POLICY IF EXISTS "Allow admin update order" ON public.orders;
DROP POLICY IF EXISTS "Allow admin delete order" ON public.orders;

DROP POLICY IF EXISTS "Allow admin all categories" ON public.categories;
CREATE POLICY "Allow admin all categories" ON public.categories FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

DROP POLICY IF EXISTS "Allow admin all products" ON public.products;
CREATE POLICY "Allow admin all products" ON public.products FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

DROP POLICY IF EXISTS "Allow admin all tables" ON public.restaurant_tables;
CREATE POLICY "Allow admin all tables" ON public.restaurant_tables FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

DROP POLICY IF EXISTS "Allow admin all promotions" ON public.promotions;
CREATE POLICY "Allow admin all promotions" ON public.promotions FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

DROP POLICY IF EXISTS "Allow admin update settings" ON public.restaurant_settings;
CREATE POLICY "Allow admin update settings" ON public.restaurant_settings FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);

DROP POLICY IF EXISTS "Allow admin read activity logs" ON public.activity_logs;
CREATE POLICY "Allow admin read activity logs" ON public.activity_logs FOR ALL TO authenticated
  USING (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb)
  WITH CHECK (auth.jwt() -> 'app_metadata' @> '{"sofra_admin": true}'::jsonb);
