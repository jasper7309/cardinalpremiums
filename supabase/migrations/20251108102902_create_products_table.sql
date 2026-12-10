/*
  # Create products table

  ## Purpose
  Store product information for Cardinal Premiums shop including vests, underwear, and apparel.

  ## New Tables
  
  ### `products`
  - `id` (uuid, primary key) - Unique identifier for each product
  - `name` (text, required) - Product name
  - `price` (text, required) - Product price (stored as text with currency symbol)
  - `image_url` (text, required) - Cloudinary image URL
  - `category` (text, required) - Product category (e.g., Vest, Underwear, Polo)
  - `sizes` (jsonb, required) - Available sizes as JSON array
  - `quality` (text) - Product quality description
  - `description` (text) - Additional product details
  - `in_stock` (boolean, default true) - Availability status
  - `created_at` (timestamptz) - When the product was added
  - `updated_at` (timestamptz) - When the product was last updated

  ## Security
  - Enable RLS on `products` table
  - Add policy for public read access (products are public)
  - Add policy for authenticated insert/update (for inventory management)

  ## Indexes
  - Index on `category` for filtering
  - Index on `in_stock` for availability queries
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price text NOT NULL,
  image_url text NOT NULL,
  category text NOT NULL,
  sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
  quality text,
  description text,
  in_stock boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Public read access for in-stock products
CREATE POLICY "Anyone can view in-stock products"
  ON products
  FOR SELECT
  USING (in_stock = true);

-- Authenticated users can insert products
CREATE POLICY "Authenticated users can insert products"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated users can update products
CREATE POLICY "Authenticated users can update products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON products(in_stock);