-- Set the id column to auto-generate UUIDs
ALTER TABLE public.analyzed_leads 
ALTER COLUMN id SET DEFAULT gen_random_uuid();