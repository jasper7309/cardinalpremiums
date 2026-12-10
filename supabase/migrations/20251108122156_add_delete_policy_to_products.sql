/*
  # Add DELETE policy for products table

  1. Changes
    - Add RLS policy to allow authenticated users to delete products
    
  2. Security
    - Only authenticated users can delete products
    - This completes the CRUD operations for the products table
*/

CREATE POLICY "Authenticated users can delete products"
  ON products
  FOR DELETE
  TO authenticated
  USING (true);
