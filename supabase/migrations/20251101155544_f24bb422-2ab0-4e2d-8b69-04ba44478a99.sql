-- Force types regeneration with a schema change
-- Add a temporary column to trigger regeneration
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS temp_trigger_column text;

-- Remove it immediately
ALTER TABLE public.customers DROP COLUMN IF EXISTS temp_trigger_column;