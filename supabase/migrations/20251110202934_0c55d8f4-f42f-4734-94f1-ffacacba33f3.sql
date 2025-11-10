-- Step 2: Drop ALL existing INSERT policies for analyzed_leads
DROP POLICY IF EXISTS "Allow webhook inserts to analyzed_leads" ON public.analyzed_leads;
DROP POLICY IF EXISTS "Allow webhook inserts with user_id" ON public.analyzed_leads;
DROP POLICY IF EXISTS "Allow anon to insert analyzed leads" ON public.analyzed_leads;
DROP POLICY IF EXISTS "Users can insert their own analyzed leads" ON public.analyzed_leads;

-- Step 3: Create ONE simple policy that allows anon key to insert
CREATE POLICY "webhook_can_insert_any_lead"
ON public.analyzed_leads
FOR INSERT
TO anon
WITH CHECK (true);

-- Step 4: Keep the SELECT policy for users to view their own leads
DROP POLICY IF EXISTS "Users can view their own analyzed leads" ON public.analyzed_leads;

CREATE POLICY "users_view_own_leads"
ON public.analyzed_leads
FOR SELECT
TO public
USING (auth.uid() = user_id);

-- Step 5: Verify RLS is enabled on the table
ALTER TABLE public.analyzed_leads ENABLE ROW LEVEL SECURITY;