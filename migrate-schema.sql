-- Add missing category_id to field_definitions table in Supabase
-- Run this in Supabase SQL Editor

ALTER TABLE field_definitions 
ADD COLUMN category_id UUID REFERENCES categories(category_id) ON DELETE CASCADE;

-- Verify
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'field_definitions' AND column_name = 'category_id';

