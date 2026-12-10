/*
  # Seed initial products

  ## Purpose
  Populate the products table with the initial product catalog from Cardinal Premiums.
  
  ## Products Added
  1. 3 in 1 Cardinal Polo Club Boxers - ₦10,000
  2. 3 in 1 5 Star Microskin Boxer - ₦10,000
  3. 5 Star Microskin Boxer Black - ₦10,000
  4. Cardinal Polo Club Boxers Red - ₦10,000
  5. Cardinal Polo Club Boxers Violet - ₦10,000
  6. Cardinal Polo Club Boxers Blue - ₦10,000
  
  ## Notes
  - All products are in the Boxers category
  - All products are available in sizes S, M, L, XL, XXL
  - All products are marked as in_stock by default
  - Uses ON CONFLICT to prevent duplicate inserts if migration is run multiple times
*/

INSERT INTO products (id, name, price, image_url, category, sizes, fabric, in_stock)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    '3 in 1 Cardinal Polo Club Boxers',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762425530/ChatGPT_Image_Nov_6_2025_11_38_19_AM_gpv2pe.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Premium Quality | GSM 250',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    '3 in 1 5 Star Microskin Boxer',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762427339/ChatGPT_Image_Nov_6_2025_12_08_37_PM_a8ljpq.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Lycra | GSM 250',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    '5 Star Microskin Boxer Black',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762426574/ChatGPT_Image_Nov_6_2025_11_55_49_AM_ldfc16.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Lycra | GSM 250',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'Cardinal Polo Club Boxers Red',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762428282/Screenshot_2025-11-06_122139_hnhs4u.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Premium Quality | GSM 250',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'Cardinal Polo Club Boxers Violet',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762428825/ChatGPT_Image_Nov_6_2025_12_33_09_PM_p3g1xj.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Premium Quality | GSM 250',
    true
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'Cardinal Polo Club Boxers Blue',
    '₦10,000',
    'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762430492/ChatGPT_Image_Nov_6_2025_01_01_13_PM_gekg1h.png',
    'Boxers',
    '["S", "M", "L", "XL", "XXL"]'::jsonb,
    'Premium Quality | GSM 250',
    true
  )
ON CONFLICT (id) DO NOTHING;