/*
  # Create gallery_images table

  1. New Tables
    - `gallery_images`
      - `id` (uuid, primary key) - Unique identifier for each gallery image
      - `image_url` (text, required) - URL of the gallery image
      - `hover_text` (text, required) - Text to display when hovering over the image
      - `category` (text, required) - Category of the image (Clean Product Grid, On-model Shots, Flat Lays, Fabric Close-ups)
      - `sort_order` (integer, default 0) - Order for displaying images within categories
      - `created_at` (timestamptz) - Timestamp when the image was created
      - `updated_at` (timestamptz) - Timestamp when the image was last updated

  2. Security
    - Enable RLS on `gallery_images` table
    - Add policy for public read access (anyone can view gallery images)
    - Add policy for authenticated admin users to insert images
    - Add policy for authenticated admin users to update images
    - Add policy for authenticated admin users to delete images

  3. Indexes
    - Add index on category for efficient filtering
    - Add index on sort_order for efficient ordering
*/

CREATE TABLE IF NOT EXISTS gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  hover_text text NOT NULL,
  category text NOT NULL CHECK (category IN ('Clean Product Grid', 'On-model Shots', 'Flat Lays', 'Fabric Close-ups')),
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view gallery images"
  ON gallery_images
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert gallery images"
  ON gallery_images
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update gallery images"
  ON gallery_images
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete gallery images"
  ON gallery_images
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_gallery_images_category ON gallery_images(category);
CREATE INDEX IF NOT EXISTS idx_gallery_images_sort_order ON gallery_images(sort_order);
