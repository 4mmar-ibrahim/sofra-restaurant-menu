-- Store admin Web Push subscriptions for background order alerts (even when site is closed)
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Only server-side service role accesses push subscriptions directly; admins cannot read others' endpoints.
REVOKE ALL ON TABLE public.push_subscriptions FROM PUBLIC, anon, authenticated;
