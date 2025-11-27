-- Migration: Add defaultPriority and defaultModel fields to category_rows table
-- Date: 2025-11-26
-- Description: Adds fields for default selection in admin panel

-- Add defaultPriority column (nullable integer for priority 1, 2, or 3)
ALTER TABLE category_rows 
ADD COLUMN IF NOT EXISTS "defaultPriority" INTEGER NULL;

COMMENT ON COLUMN category_rows."defaultPriority" IS 'Default priority for this row in category (1, 2, or 3)';

-- Add defaultModel column (nullable varchar for rail model: T5T9, T5T16, T9T16)
ALTER TABLE category_rows 
ADD COLUMN IF NOT EXISTS "defaultModel" VARCHAR(50) NULL;

COMMENT ON COLUMN category_rows."defaultModel" IS 'Model for rail category defaults (T5T9, T5T16, T9T16)';

-- Verify columns were added
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'category_rows' 
AND column_name IN ('defaultPriority', 'defaultModel');

