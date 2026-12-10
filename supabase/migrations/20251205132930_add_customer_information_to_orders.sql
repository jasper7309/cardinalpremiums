/*
  # Add Customer Information Fields to Orders

  1. Changes to Orders Table
    - Add `customer_full_name` (text) - Buyer's full name at time of order
    - Add `customer_email` (text) - Buyer's email at time of order
    - Add `customer_phone` (text) - Primary contact phone number
    - Add `customer_alternative_phone` (text) - Optional secondary contact
    - Add `shipping_street_address` (text) - Street address line
    - Add `shipping_city` (text) - City name
    - Add `shipping_state` (text) - State/Province
    - Add `shipping_postal_code` (text) - ZIP/Postal code
    - Add `shipping_country` (text) - Country name (default: Nigeria)
    - Add `special_instructions` (text) - Optional delivery notes

  2. Indexes
    - Add index on customer_full_name for faster admin searches
    - Add index on customer_phone for faster phone number lookups
    - Add index on customer_email for faster email searches

  3. Security
    - No changes to RLS policies needed (already secured through user_id)
    - Customer information is protected by existing row-level security

  4. Important Notes
    - These fields store a snapshot of customer info at time of order
    - Data is preserved even if user profile changes later
    - Admin can use this info to contact buyers and arrange delivery
    - All fields except alternative_phone and special_instructions are required
*/

-- Add customer information columns to orders table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_full_name'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_full_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_email'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_email text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_phone'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_phone text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_alternative_phone'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_alternative_phone text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipping_street_address'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipping_street_address text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipping_city'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipping_city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipping_state'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipping_state text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipping_postal_code'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipping_postal_code text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shipping_country'
  ) THEN
    ALTER TABLE orders ADD COLUMN shipping_country text DEFAULT 'Nigeria';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'special_instructions'
  ) THEN
    ALTER TABLE orders ADD COLUMN special_instructions text;
  END IF;
END $$;

-- Create indexes for faster admin searches
CREATE INDEX IF NOT EXISTS idx_orders_customer_full_name ON orders(customer_full_name);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);