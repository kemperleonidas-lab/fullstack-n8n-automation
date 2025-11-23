-- Add business_match_status column to store text status like "Company matches domain"
ALTER TABLE analyzed_leads 
ADD COLUMN business_match_status TEXT;