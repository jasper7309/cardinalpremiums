/*
  # Create Blog Comments Table

  1. New Tables
    - `blog_comments`
      - `id` (uuid, primary key) - Unique identifier for each comment
      - `blog_post_id` (uuid, foreign key) - References the blog post
      - `author_name` (text) - Name of the comment author
      - `author_email` (text) - Email of the comment author
      - `comment_text` (text) - The actual comment content
      - `approved` (boolean) - Whether the comment has been approved by admin
      - `created_at` (timestamptz) - Timestamp when comment was created

  2. Security
    - Enable RLS on `blog_comments` table
    - Add policy for anyone to create comments (insert)
    - Add policy for anyone to read approved comments (select)
    - Add policy for authenticated admin users to update comment approval status
    - Add policy for authenticated admin users to delete comments

  3. Indexes
    - Add index on blog_post_id for faster lookups
    - Add index on approved status for filtering
*/

CREATE TABLE IF NOT EXISTS blog_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_post_id uuid NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  author_email text NOT NULL,
  comment_text text NOT NULL,
  approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_blog_comments_post_id ON blog_comments(blog_post_id);
CREATE INDEX IF NOT EXISTS idx_blog_comments_approved ON blog_comments(approved);

-- Enable RLS
ALTER TABLE blog_comments ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can create comments (they'll be pending approval)
CREATE POLICY "Anyone can create comments"
  ON blog_comments FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policy: Anyone can view approved comments
CREATE POLICY "Anyone can view approved comments"
  ON blog_comments FOR SELECT
  TO anon, authenticated
  USING (approved = true);

-- Policy: Authenticated users can view all comments (for admin dashboard)
CREATE POLICY "Authenticated users can view all comments"
  ON blog_comments FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Authenticated users can update comment approval status
CREATE POLICY "Authenticated users can update comments"
  ON blog_comments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete comments
CREATE POLICY "Authenticated users can delete comments"
  ON blog_comments FOR DELETE
  TO authenticated
  USING (true);