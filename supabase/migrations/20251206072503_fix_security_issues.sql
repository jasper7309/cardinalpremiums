/*
  # Fix Security Issues

  1. RLS Policy Performance - Fix blog_comments policy using select() subquery
  2. Drop Unused Indexes - Remove 13 unused indexes from various tables
  
  ## Changes
  
  ### blog_comments table
  - Replace auth.role() call with (select auth.role()) in RLS policy for better performance
  
  ### Dropped Unused Indexes
  - order_items: idx_order_items_product_id
  - orders: idx_orders_customer_full_name, idx_orders_customer_phone, idx_orders_customer_email, idx_orders_payment_reference, idx_orders_order_number
  - cart_items: idx_cart_items_session, idx_cart_items_product, idx_cart_items_user_id
  - blog_comments: idx_blog_comments_approved
  - contact_submissions: idx_contact_submissions_status, idx_contact_submissions_inquiry_type
  - gallery_images: idx_gallery_images_sort_order
  
  These indexes were not being used by queries and increase maintenance overhead.
*/

-- Fix RLS policy performance for blog_comments
DROP POLICY IF EXISTS "View comments based on authentication" ON blog_comments;

CREATE POLICY "View comments based on authentication"
  ON blog_comments FOR SELECT
  USING (
    CASE
      WHEN (select auth.role()) = 'authenticated'::text THEN true
      ELSE (approved = true)
    END
  );

-- Drop unused indexes
DROP INDEX IF EXISTS idx_order_items_product_id;
DROP INDEX IF EXISTS idx_orders_customer_full_name;
DROP INDEX IF EXISTS idx_orders_customer_phone;
DROP INDEX IF EXISTS idx_orders_customer_email;
DROP INDEX IF EXISTS idx_orders_payment_reference;
DROP INDEX IF EXISTS idx_orders_order_number;
DROP INDEX IF EXISTS idx_cart_items_session;
DROP INDEX IF EXISTS idx_cart_items_product;
DROP INDEX IF EXISTS idx_cart_items_user_id;
DROP INDEX IF EXISTS idx_blog_comments_approved;
DROP INDEX IF EXISTS idx_contact_submissions_status;
DROP INDEX IF EXISTS idx_contact_submissions_inquiry_type;
DROP INDEX IF EXISTS idx_gallery_images_sort_order;
