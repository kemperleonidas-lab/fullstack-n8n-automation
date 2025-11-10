-- 1) Drop the current webhook policy that restricts to NULL user_id
DROP POLICY IF EXISTS "Allow webhook inserts to analyzed_leads" ON public.analyzed_leads;

-- 2) Create new policy that allows anon key to insert with ANY user_id
CREATE POLICY "Allow webhook inserts with user_id"
ON public.analyzed_leads
FOR INSERT
TO anon
WITH CHECK (true);

-- 3) Make user_id NOT NULL again (since every lead needs an owner)
ALTER TABLE public.analyzed_leads
  ALTER COLUMN user_id SET NOT NULL;

-- 4) Add foreign key constraint to auth.users
ALTER TABLE public.analyzed_leads
ADD CONSTRAINT fk_user_id
FOREIGN KEY (user_id) 
REFERENCES auth.users(id)
ON DELETE CASCADE;