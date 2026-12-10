/*
  # Create User Profiles and Orders System

  1. New Tables
    - `user_profiles`
      - `id` (uuid, primary key) - References auth.users(id)
      - `full_name` (text) - User's full name
      - `phone` (text) - Contact phone number
      - `shipping_address` (text) - Default shipping address
      - `created_at` (timestamptz) - Account creation timestamp
      - `updated_at` (timestamptz) - Last profile update timestamp
    
    - `orders`
      - `id` (uuid, primary key) - Unique order identifier
      - `user_id` (uuid, foreign key) - References auth.users(id)
      - `order_number` (text, unique) - Human-readable order number
      - `status` (text) - Order status (pending, processing, shipped, delivered, cancelled)
      - `subtotal` (numeric) - Order subtotal before tax
      - `tax` (numeric) - Tax amount
      - `total` (numeric) - Total order amount
      - `shipping_address` (text) - Shipping address for this order
      - `created_at` (timestamptz) - Order placement timestamp
      - `updated_at` (timestamptz) - Last status update timestamp
    
    - `order_items`
      - `id` (uuid, primary key) - Unique order item identifier
      - `order_id` (uuid, foreign key) - References orders(id)
      - `product_id` (uuid, foreign key) - References products(id)
      - `product_name` (text) - Product name snapshot
      - `product_price` (text) - Product price snapshot
      - `product_image_url` (text) - Product image snapshot
      - `size` (text) - Selected size
      - `quantity` (integer) - Quantity ordered
      - `created_at` (timestamptz) - Item creation timestamp

  2. Updates to Existing Tables
    - Add `user_id` column to `cart_items` table
    - Update indexes to support user_id lookups
    
  3. Security
    - Enable RLS on all new tables
    - Add policies for users to read/update their own profiles
    - Add policies for users to read their own orders
    - Add policies for authenticated users to create orders
    - Update cart_items policies to check user_id when present

  4. Functions
    - Create trigger function to auto-create user profile on signup
    - Create function to generate unique order numbers

  5. Important Notes
    - User profiles are created automatically when users sign up
    - Orders preserve product details at time of purchase
    - Cart items support both guest (session_id) and authenticated (user_id) users
    - Order numbers follow format: ORD-YYYYMMDD-XXXX
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  shipping_address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  subtotal numeric(10, 2) NOT NULL,
  tax numeric(10, 2) NOT NULL,
  total numeric(10, 2) NOT NULL,
  shipping_address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled'))
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name text NOT NULL,
  product_price text NOT NULL,
  product_image_url text NOT NULL,
  size text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT positive_quantity CHECK (quantity > 0)
);

-- Add user_id to cart_items if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cart_items' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE cart_items ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_profiles_id ON user_profiles(id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- User Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Orders Policies
CREATE POLICY "Users can view their own orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Order Items Policies
CREATE POLICY "Users can view their own order items"
  ON order_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create order items for their orders"
  ON order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Update cart_items policies to support user_id
DROP POLICY IF EXISTS "Users can view their own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can insert their own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can update their own cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can delete their own cart items" ON cart_items;

CREATE POLICY "Users can view cart items"
  ON cart_items
  FOR SELECT
  USING (
    (user_id IS NULL) OR 
    (auth.uid() = user_id)
  );

CREATE POLICY "Users can insert cart items"
  ON cart_items
  FOR INSERT
  WITH CHECK (
    (user_id IS NULL) OR 
    (auth.uid() = user_id)
  );

CREATE POLICY "Users can update cart items"
  ON cart_items
  FOR UPDATE
  USING (
    (user_id IS NULL) OR 
    (auth.uid() = user_id)
  )
  WITH CHECK (
    (user_id IS NULL) OR 
    (auth.uid() = user_id)
  );

CREATE POLICY "Users can delete cart items"
  ON cart_items
  FOR DELETE
  USING (
    (user_id IS NULL) OR 
    (auth.uid() = user_id)
  );

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, created_at, updated_at)
  VALUES (new.id, now(), now());
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to generate unique order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text AS $$
DECLARE
  order_num text;
  date_part text;
  counter int;
BEGIN
  date_part := TO_CHAR(NOW(), 'YYYYMMDD');
  
  SELECT COUNT(*) + 1 INTO counter
  FROM orders
  WHERE order_number LIKE 'ORD-' || date_part || '-%';
  
  order_num := 'ORD-' || date_part || '-' || LPAD(counter::text, 4, '0');
  
  RETURN order_num;
END;
$$ LANGUAGE plpgsql;