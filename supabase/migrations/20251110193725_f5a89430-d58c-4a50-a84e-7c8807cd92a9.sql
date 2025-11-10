-- Drop the existing policy
DROP POLICY IF EXISTS "Allow anon insert leads" ON public.analyzed_leads;

-- Create new policy that fully permits INSERT for anon key
CREATE POLICY "Allow anon to insert analyzed leads"
ON public.analyzed_leads
FOR INSERT
TO anon
WITH CHECK (true);