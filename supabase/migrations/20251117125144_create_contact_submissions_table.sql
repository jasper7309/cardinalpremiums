/*
  # Create Contact Submissions Table

  ## Overview
  This migration creates a table to store all customer contact form submissions from the website.
  It enables the business to track, manage, and respond to customer inquiries efficiently.

  ## New Tables
  
  ### `contact_submissions`
  Stores all contact form submissions with comprehensive details:
  - `id` (uuid, primary key) - Unique identifier for each submission
  - `full_name` (text, required) - Customer's full name
  - `email` (text, required) - Customer's email address for follow-up
  - `phone` (text, optional) - Customer's phone number for direct contact
  - `inquiry_type` (text, required) - Category of inquiry (order issue, product inquiry, wholesale, return, other)
  - `message` (text, required) - Detailed message from the customer
  - `status` (text, required) - Submission status: 'new', 'read', 'responded', 'closed'
  - `admin_notes` (text, optional) - Internal notes for admins to track follow-up
  - `created_at` (timestamptz) - Automatic timestamp when submission was created
  - `updated_at` (timestamptz) - Automatic timestamp when submission was last modified

  ## Indexes
  - Index on `status` for efficient filtering in admin dashboard
  - Index on `inquiry_type` for analytics and filtering
  - Index on `created_at` for chronological sorting

  ## Security
  - Enable Row Level Security (RLS)
  - Public INSERT policy: Anyone can submit the contact form (unauthenticated users)
  - Admin SELECT policy: Only authenticated users can view submissions
  - Admin UPDATE policy: Only authenticated users can update submission status/notes
  
  ## Important Notes
  - The table allows public inserts so customers don't need to be logged in to contact support
  - All customer data is protected with RLS - only admins can view submissions
  - The status field helps track inquiry lifecycle from new to closed
  - Admin notes field enables internal communication without exposing to customers
*/

-- Create contact_submissions table
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  inquiry_type text NOT NULL CHECK (inquiry_type IN ('order_issue', 'product_inquiry', 'wholesale', 'return_exchange', 'other')),
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'responded', 'closed')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_inquiry_type ON contact_submissions(inquiry_type);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at ON contact_submissions(created_at DESC);

-- Enable Row Level Security
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can submit a contact form (public insert)
CREATE POLICY "Anyone can submit contact form"
  ON contact_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policy: Only authenticated users can view submissions
CREATE POLICY "Authenticated users can view all submissions"
  ON contact_submissions
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy: Only authenticated users can update submissions
CREATE POLICY "Authenticated users can update submissions"
  ON contact_submissions
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_contact_submissions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to call the function before updates
DROP TRIGGER IF EXISTS update_contact_submissions_updated_at_trigger ON contact_submissions;
CREATE TRIGGER update_contact_submissions_updated_at_trigger
  BEFORE UPDATE ON contact_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_contact_submissions_updated_at();