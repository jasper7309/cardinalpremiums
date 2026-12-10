import { supabase, BlogPost } from '../lib/supabase';

export async function getAllBlogPostsForAdmin(): Promise<BlogPost[]> {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Failed to fetch blog posts:', error);
    throw error;
  }
}

export async function createBlogPost(
  postData: Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>
): Promise<BlogPost> {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .insert([{
        title: postData.title,
        slug: postData.slug,
        excerpt: postData.excerpt,
        image_url: postData.image_url,
        content: postData.content,
        published: postData.published ?? true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Database error creating blog post:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from insert');
    }

    return data as BlogPost;
  } catch (error) {
    console.error('Failed to create blog post:', error);
    throw error;
  }
}

export async function updateBlogPost(
  id: string,
  postData: Partial<BlogPost>
): Promise<BlogPost> {
  try {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (postData.title !== undefined) updateData.title = postData.title;
    if (postData.slug !== undefined) updateData.slug = postData.slug;
    if (postData.excerpt !== undefined) updateData.excerpt = postData.excerpt;
    if (postData.image_url !== undefined) updateData.image_url = postData.image_url;
    if (postData.content !== undefined) updateData.content = postData.content;
    if (postData.published !== undefined) updateData.published = postData.published;

    const { data, error } = await supabase
      .from('blog_posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error updating blog post:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from update');
    }

    return data as BlogPost;
  } catch (error) {
    console.error('Failed to update blog post:', error);
    throw error;
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Database error deleting blog post:', error);
      throw error;
    }
  } catch (error) {
    console.error('Failed to delete blog post:', error);
    throw error;
  }
}

export async function toggleBlogPostPublished(
  id: string,
  published: boolean
): Promise<BlogPost> {
  return updateBlogPost(id, { published });
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
