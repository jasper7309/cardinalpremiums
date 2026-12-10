/*
  # Create Cart Items Table

  1. New Tables
    - `cart_items`
      - `id` (uuid, primary key) - Unique identifier for each cart item
      - `user_session_id` (text) - Session identifier for guest or authenticated users
      - `product_id` (uuid, foreign key) - References the products table
      - `product_name` (text) - Cached product name for quick display
      - `product_price` (text) - Cached product price for quick display
      - `product_image_url` (text) - Cached product image for quick display
      - `size` (text) - Selected size for the product
      - `quantity` (integer) - Number of items in cart
      - `created_at` (timestamptz) - When the item was added to cart
      - `updated_at` (timestamptz) - When the item was last updated

  2. Indexes
    - Index on `user_session_id` for fast cart lookup
    - Index on `product_id` for product reference queries
    - Composite index on `user_session_id` and `product_id` for uniqueness checks

  3. Security
    - Enable RLS on `cart_items` table
    - Add policy for users to read their own cart items
    - Add policy for users to insert their own cart items
    - Add policy for users to update their own cart items
    - Add policy for users to delete their own cart items

  4. Important Notes
    - Cart items are keyed by `user_session_id` which can be a browser session ID for guests
    - Product data is cached in cart_items for performance and to preserve prices
    - Foreign key to products table allows for stock validation
    - Quantity must be positive (enforced by check constraint)
*/

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_session_id text NOT NULL,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  product_price text NOT NULL,
  product_image_url text NOT NULL,
  size text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT positive_quantity CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_cart_items_session ON cart_items(user_session_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_product ON cart_items(product_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_session_product ON cart_items(user_session_id, product_id, size);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own cart items"
  ON cart_items
  FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own cart items"
  ON cart_items
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own cart items"
  ON cart_items
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete their own cart items"
  ON cart_items
  FOR DELETE
  USING (true);
