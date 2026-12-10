/*
  # Add DELETE policy for blog_posts table

  1. Changes
    - Add RLS policy to allow authenticated users to delete blog posts
    
  2. Security
    - Only authenticated users can delete blog posts
    - This completes the CRUD operations for the blog_posts table
*/

CREATE POLICY "Authenticated users can delete blog posts"
  ON blog_posts
  FOR DELETE
  TO authenticated
  USING (true);
