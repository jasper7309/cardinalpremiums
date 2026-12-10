/*
  # Create blog_posts table

  ## Purpose
  Store blog content for Cardinal Premiums showcasing expertise in premium cotton fabrics, GSM quality, and craftsmanship.

  ## New Tables
  
  ### `blog_posts`
  - `id` (uuid, primary key) - Unique identifier for each blog post
  - `title` (text, required) - Blog post title
  - `slug` (text, required, unique) - URL-friendly identifier for routing
  - `excerpt` (text, required) - Short preview text (2-3 lines)
  - `image_url` (text, required) - Cloudinary image URL
  - `content` (text) - Full blog post content (optional for now)
  - `published` (boolean, default true) - Publication status
  - `created_at` (timestamptz) - When the post was created
  - `updated_at` (timestamptz) - When the post was last updated

  ## Security
  - Enable RLS on `blog_posts` table
  - Add policy for public read access (blog posts are public content)
  - Add policy for authenticated insert/update (for content management in future)

  ## Indexes
  - Index on `slug` for fast lookups by URL
  - Index on `published` and `created_at` for filtering and sorting
*/

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text NOT NULL,
  image_url text NOT NULL,
  content text,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Public read access for published blog posts
CREATE POLICY "Anyone can view published blog posts"
  ON blog_posts
  FOR SELECT
  USING (published = true);

-- Authenticated users can insert blog posts (for future CMS)
CREATE POLICY "Authenticated users can insert blog posts"
  ON blog_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated users can update blog posts (for future CMS)
CREATE POLICY "Authenticated users can update blog posts"
  ON blog_posts
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_created ON blog_posts(published, created_at DESC);