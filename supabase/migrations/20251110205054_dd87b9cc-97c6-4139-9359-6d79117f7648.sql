-- Re-enable RLS on analyzed_leads
ALTER TABLE public.analyzed_leads ENABLE ROW LEVEL SECURITY;

-- Verify the webhook INSERT policy still exists (this is idempotent)
-- If it doesn't exist, create it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'analyzed_leads' 
    AND policyname = 'webhook_can_insert_any_lead'
  ) THEN
    CREATE POLICY "webhook_can_insert_any_lead"
    ON public.analyzed_leads
    FOR INSERT
    TO anon
    WITH CHECK (true);
  END IF;
END $$;