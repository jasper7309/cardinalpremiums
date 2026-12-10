/*
  # Add fabric column to products table

  ## Changes
  - Add `fabric` column to products table for storing fabric details like "Premium Quality | GSM 250"
  - This column will replace the generic `quality` field with more specific fabric information
  
  ## Notes
  - Using conditional check to ensure column is only added if it doesn't exist
  - Column is optional (nullable) to support products without fabric details
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'fabric'
  ) THEN
    ALTER TABLE products ADD COLUMN fabric text;
  END IF;
END $$;