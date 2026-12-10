/*
  # Add Secondary Image URL to Products Table

  ## Purpose
  Add support for a secondary product image that displays on hover, enhancing the shopping experience with alternate product views.

  ## Changes
  1. Add Column
    - `secondary_image_url` (text, optional) - Cloudinary URL for alternate product image
    
  ## Notes
  - Field is optional (nullable) for backward compatibility with existing products
  - When set, this image will display when users hover over product cards
  - Validation for URL format should be handled at the application level
*/

-- Add secondary_image_url column to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'secondary_image_url'
  ) THEN
    ALTER TABLE products ADD COLUMN secondary_image_url text;
  END IF;
END $$;

-- Add comment to document the column purpose
COMMENT ON COLUMN products.secondary_image_url IS 'Optional secondary image URL that displays on product card hover';
