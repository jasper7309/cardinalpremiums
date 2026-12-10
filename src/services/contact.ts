import { supabase } from '../lib/supabase';

export interface ContactSubmission {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  inquiry_type: 'order_issue' | 'product_inquiry' | 'wholesale' | 'return_exchange' | 'other';
  message: string;
  status: 'new' | 'read' | 'responded' | 'closed';
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactFormData {
  full_name: string;
  email: string;
  phone?: string;
  inquiry_type: 'order_issue' | 'product_inquiry' | 'wholesale' | 'return_exchange' | 'other';
  message: string;
}

export async function submitContactForm(data: ContactFormData): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('contact_submissions')
      .insert([{
        full_name: data.full_name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
        inquiry_type: data.inquiry_type,
        message: data.message.trim(),
        status: 'new'
      }]);

    if (error) {
      console.error('Error submitting contact form:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error submitting contact form:', error);
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}

export async function getAllContactSubmissions(): Promise<ContactSubmission[]> {
  try {
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching contact submissions:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching contact submissions:', error);
    return [];
  }
}

export async function updateContactSubmissionStatus(
  id: string,
  status: ContactSubmission['status'],
  adminNotes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const updateData: { status: string; admin_notes?: string } = { status };
    if (adminNotes !== undefined) {
      updateData.admin_notes = adminNotes;
    }

    const { error } = await supabase
      .from('contact_submissions')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating contact submission:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error updating contact submission:', error);
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}

export async function getContactSubmissionsByStatus(status: ContactSubmission['status']): Promise<ContactSubmission[]> {
  try {
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching contact submissions by status:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Unexpected error fetching contact submissions by status:', error);
    return [];
  }
}

export function getInquiryTypeLabel(inquiryType: ContactSubmission['inquiry_type']): string {
  const labels = {
    order_issue: 'Order Issue',
    product_inquiry: 'Product Inquiry',
    wholesale: 'Wholesale / Bulk Order',
    return_exchange: 'Return / Exchange',
    other: 'Other'
  };
  return labels[inquiryType] || inquiryType;
}

export function getStatusLabel(status: ContactSubmission['status']): string {
  const labels = {
    new: 'New',
    read: 'Read',
    responded: 'Responded',
    closed: 'Closed'
  };
  return labels[status] || status;
}

export function getStatusColor(status: ContactSubmission['status']): string {
  const colors = {
    new: 'bg-blue-100 text-blue-800',
    read: 'bg-yellow-100 text-yellow-800',
    responded: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export async function deleteContactSubmission(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('contact_submissions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting contact submission:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error deleting contact submission:', error);
    return { success: false, error: 'An unexpected error occurred. Please try again.' };
  }
}
