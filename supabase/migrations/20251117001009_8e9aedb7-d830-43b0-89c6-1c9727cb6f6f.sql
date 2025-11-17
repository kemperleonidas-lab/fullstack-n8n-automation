-- Add new columns to customers table for usage-based pricing
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS selected_lead_limit INTEGER DEFAULT 500,
ADD COLUMN IF NOT EXISTS current_price DECIMAL(10,2) DEFAULT 9.00,
ADD COLUMN IF NOT EXISTS billing_cycle TEXT DEFAULT 'monthly';