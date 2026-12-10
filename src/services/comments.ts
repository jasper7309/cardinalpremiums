import { supabase } from '../lib/supabase';

export interface BlogComment {
  id: string;
  blog_post_id: string;
  author_name: string;
  author_email: string;
  comment_text: string;
  approved: boolean;
  created_at: string;
  blog_post_title?: string;
}

export async function getAllComments(): Promise<BlogComment[]> {
  const { data, error } = await supabase
    .from('blog_comments')
    .select(`
      *,
      blog_posts!inner(title)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching comments:', error);
    throw error;
  }

  return (data || []).map((comment: any) => ({
    ...comment,
    blog_post_title: comment.blog_posts?.title,
  }));
}

export async function approveComment(id: string): Promise<void> {
  const { error } = await supabase
    .from('blog_comments')
    .update({ approved: true })
    .eq('id', id);

  if (error) {
    console.error('Error approving comment:', error);
    throw error;
  }
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase
    .from('blog_comments')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
}

export async function toggleCommentApproval(id: string, approved: boolean): Promise<void> {
  const { error } = await supabase
    .from('blog_comments')
    .update({ approved })
    .eq('id', id);

  if (error) {
    console.error('Error toggling comment approval:', error);
    throw error;
  }
}
