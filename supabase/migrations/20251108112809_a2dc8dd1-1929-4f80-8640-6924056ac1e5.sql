-- Add service role read access to customers table for n8n integration
CREATE POLICY "Service role can read all customers"
ON public.customers
FOR SELECT
USING (auth.role() = 'service_role');