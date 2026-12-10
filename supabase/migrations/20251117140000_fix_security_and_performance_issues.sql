/*
  # Fix Security and Performance Issues

  ## Changes Overview
  This migration addresses critical security and performance issues identified in the database audit.

  ## 1. Index Optimization
  - Add missing foreign key index on `order_items.product_id` for optimal join performance
  - This prevents table scans when querying order items by product

  ## 2. RLS Performance Optimization
  - Wrap all `auth.uid()` calls with `(SELECT auth.uid())` to cache the result
  - This prevents re-evaluation of auth functions for each row, significantly improving query performance
  - Affects policies on: user_profiles, orders, order_items, cart_items

  ## 3. Function Security Hardening
  - Fix search_path vulnerability in all custom functions
  - Add `SECURITY DEFINER SET search_path = public` to prevent privilege escalation
  - Affects: handle_new_user, update_contact_submissions_updated_at, generate_order_number

  ## 4. RLS Policy Cleanup
  - Remove duplicate permissive policies on blog_comments
  - Consolidate into single, efficient policy structure
  - Maintain admin access while improving performance

  ## Security Notes
  - All changes maintain existing access control logic
  - Performance improvements do not compromise security
  - Function search_path fixes prevent potential SQL injection vectors
*/

-- ============================================================================
-- 1. ADD MISSING FOREIGN KEY INDEX
-- ============================================================================

-- Add index on order_items.product_id for optimal foreign key performance
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);


-- ============================================================================
-- 2. OPTIMIZE RLS POLICIES - USER_PROFILES
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;

-- Recreate with optimized auth.uid() calls wrapped in SELECT
CREATE POLICY "Users can view their own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);


-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES - ORDERS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
DROP POLICY IF EXISTS "Users can create their own orders" ON orders;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can view their own orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own orders"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);


-- ============================================================================
-- 4. OPTIMIZE RLS POLICIES - ORDER_ITEMS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own order items" ON order_items;
DROP POLICY IF EXISTS "Users can create order items for their orders" ON order_items;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can view their own order items"
  ON order_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = (SELECT auth.uid())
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
      AND orders.user_id = (SELECT auth.uid())
    )
  );


-- ============================================================================
-- 5. OPTIMIZE RLS POLICIES - CART_ITEMS
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can insert cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can update cart items" ON cart_items;
DROP POLICY IF EXISTS "Users can delete cart items" ON cart_items;

-- Recreate with optimized auth.uid() calls
CREATE POLICY "Users can view cart items"
  ON cart_items
  FOR SELECT
  USING (
    (user_id IS NULL) OR
    ((SELECT auth.uid()) = user_id)
  );

CREATE POLICY "Users can insert cart items"
  ON cart_items
  FOR INSERT
  WITH CHECK (
    (user_id IS NULL) OR
    ((SELECT auth.uid()) = user_id)
  );

CREATE POLICY "Users can update cart items"
  ON cart_items
  FOR UPDATE
  USING (
    (user_id IS NULL) OR
    ((SELECT auth.uid()) = user_id)
  )
  WITH CHECK (
    (user_id IS NULL) OR
    ((SELECT auth.uid()) = user_id)
  );

CREATE POLICY "Users can delete cart items"
  ON cart_items
  FOR DELETE
  USING (
    (user_id IS NULL) OR
    ((SELECT auth.uid()) = user_id)
  );


-- ============================================================================
-- 6. FIX DUPLICATE PERMISSIVE POLICIES - BLOG_COMMENTS
-- ============================================================================

-- Drop the duplicate policies
DROP POLICY IF EXISTS "Anyone can view approved comments" ON blog_comments;
DROP POLICY IF EXISTS "Authenticated users can view all comments" ON blog_comments;

-- Create single consolidated SELECT policy
-- This policy allows:
-- - Anonymous users to view approved comments only
-- - Authenticated users to view all comments (for admin dashboard)
CREATE POLICY "View comments based on authentication"
  ON blog_comments
  FOR SELECT
  USING (
    CASE
      WHEN auth.role() = 'authenticated' THEN true
      ELSE approved = true
    END
  );


-- ============================================================================
-- 7. FIX FUNCTION SEARCH PATH SECURITY
-- ============================================================================

-- Fix handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, created_at, updated_at)
  VALUES (new.id, now(), now());
  RETURN new;
END;
$$;

-- Fix generate_order_number function
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  order_num text;
  date_part text;
  counter int;
BEGIN
  date_part := TO_CHAR(NOW(), 'YYYYMMDD');

  SELECT COUNT(*) + 1 INTO counter
  FROM public.orders
  WHERE order_number LIKE 'ORD-' || date_part || '-%';

  order_num := 'ORD-' || date_part || '-' || LPAD(counter::text, 4, '0');

  RETURN order_num;
END;
$$;

-- Check if update_contact_submissions_updated_at exists and fix it
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'update_contact_submissions_updated_at'
  ) THEN
    EXECUTE '
      CREATE OR REPLACE FUNCTION public.update_contact_submissions_updated_at()
      RETURNS trigger
      LANGUAGE plpgsql
      SECURITY DEFINER
      SET search_path = public
      AS $func$
      BEGIN
        NEW.updated_at = now();
        RETURN NEW;
      END;
      $func$;
    ';
  END IF;
END $$;
