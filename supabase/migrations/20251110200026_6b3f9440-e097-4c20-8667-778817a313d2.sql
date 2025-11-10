-- 1) Make user_id nullable to allow webhook (anon) inserts with NULL user_id
ALTER TABLE public.analyzed_leads
  ALTER COLUMN user_id DROP NOT NULL;

-- 2) Remove any existing anon insert policies and the conflicting user insert policy
DROP POLICY IF EXISTS "Allow anon insert leads" ON public.analyzed_leads;
DROP POLICY IF EXISTS "Allow anon to insert analyzed leads" ON public.analyzed_leads;
DROP POLICY IF EXISTS "Users can insert their own analyzed leads" ON public.analyzed_leads;

-- 3) Create the recommended webhook-specific anon policy
CREATE POLICY "Allow webhook inserts to analyzed_leads"
ON public.analyzed_leads
FOR INSERT
TO anon
WITH CHECK (user_id IS NULL);

-- 4) Recreate user insert policy scoped to authenticated users only
CREATE POLICY "Users can insert their own analyzed leads"
ON public.analyzed_leads
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Note: Keep existing SELECT policy as-is
-- (Users can view their own analyzed leads) FOR SELECT USING (auth.uid() = user_id)
