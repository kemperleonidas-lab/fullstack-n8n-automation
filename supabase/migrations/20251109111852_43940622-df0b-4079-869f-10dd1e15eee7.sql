-- Allow n8n to insert leads via anon key
CREATE POLICY "Allow anon insert leads"
ON public.analyzed_leads
FOR INSERT
TO anon
WITH CHECK (true);