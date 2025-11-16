-- Replace customers_public view with a real, synced table accessible to anon/auth
-- 1) Drop the existing view if present
DROP VIEW IF EXISTS public.customers_public;

-- 2) Create the public table that mirrors a subset of customers
CREATE TABLE IF NOT EXISTS public.customers_public (
  user_id uuid PRIMARY KEY,
  monthly_limit integer NOT NULL DEFAULT 500,
  webhook_alerts_enabled boolean NOT NULL DEFAULT false,
  webhook_url text,
  plan_tier text NOT NULL DEFAULT 'starter'
);

-- 3) Seed it from current customers
INSERT INTO public.customers_public (user_id, monthly_limit, webhook_alerts_enabled, webhook_url, plan_tier)
SELECT c.user_id,
       c.monthly_limit,
       COALESCE(c.webhook_alerts_enabled, false),
       c.webhook_url,
       c.plan_tier
FROM public.customers c
ON CONFLICT (user_id) DO UPDATE SET
  monthly_limit = EXCLUDED.monthly_limit,
  webhook_alerts_enabled = EXCLUDED.webhook_alerts_enabled,
  webhook_url = EXCLUDED.webhook_url,
  plan_tier = EXCLUDED.plan_tier;

-- 4) RLS: make it publicly readable on purpose (read-only)
ALTER TABLE public.customers_public ENABLE ROW LEVEL SECURITY;

-- Allow anon to read all rows
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'customers_public' AND policyname = 'Public can read customers_public (anon)'
  ) THEN
    CREATE POLICY "Public can read customers_public (anon)"
    ON public.customers_public
    FOR SELECT
    TO anon
    USING (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'customers_public' AND policyname = 'Public can read customers_public (authenticated)'
  ) THEN
    CREATE POLICY "Public can read customers_public (authenticated)"
    ON public.customers_public
    FOR SELECT
    TO authenticated
    USING (true);
  END IF;
END$$;

GRANT SELECT ON public.customers_public TO anon, authenticated;

-- 5) Sync triggers to keep table up to date
CREATE OR REPLACE FUNCTION public.sync_customers_to_public()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.customers_public WHERE user_id = OLD.user_id;
    RETURN OLD;
  ELSE
    INSERT INTO public.customers_public (user_id, monthly_limit, webhook_alerts_enabled, webhook_url, plan_tier)
    VALUES (NEW.user_id, NEW.monthly_limit, COALESCE(NEW.webhook_alerts_enabled, false), NEW.webhook_url, NEW.plan_tier)
    ON CONFLICT (user_id) DO UPDATE SET
      monthly_limit = EXCLUDED.monthly_limit,
      webhook_alerts_enabled = EXCLUDED.webhook_alerts_enabled,
      webhook_url = EXCLUDED.webhook_url,
      plan_tier = EXCLUDED.plan_tier;
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS customers_to_public_ins_upd ON public.customers;
DROP TRIGGER IF EXISTS customers_to_public_del ON public.customers;

CREATE TRIGGER customers_to_public_ins_upd
AFTER INSERT OR UPDATE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.sync_customers_to_public();

CREATE TRIGGER customers_to_public_del
AFTER DELETE ON public.customers
FOR EACH ROW EXECUTE FUNCTION public.sync_customers_to_public();