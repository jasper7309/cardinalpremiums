import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { supabase, BlogPost } from '../lib/supabase';
import ShareButton from '../components/ShareButton';
import CommentSection from '../components/CommentSection';

export default function BlogPostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      fetchBlogPost();
    }
  }, [slug]);

  const fetchBlogPost = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setError('Blog post not found');
        return;
      }

      setPost(data);
    } catch (err) {
      console.error('Error fetching blog post:', err);
      setError('Failed to load blog post');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const estimateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return minutes;
  };

  if (loading) {
    return (
      <div className="pt-32 min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="pt-32 min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-4xl font-bold text-[#222] mb-4">
            {error || 'Blog post not found'}
          </h1>
          <p className="text-gray-600 mb-8">
            The blog post you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-[#C5A13E] hover:border-[#C5A13E] hover:text-white transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  const currentUrl = window.location.href;

  return (
    <div className="pt-32 bg-white min-h-screen">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/blog')}
          className="inline-flex items-center gap-2 text-[#C5A13E] font-medium hover:gap-3 transition-all duration-300 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </button>

        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-[#222] mb-4 leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(post.created_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{estimateReadingTime(post.content)} min read</span>
            </div>
          </div>

          <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
            <ShareButton url={currentUrl} title={post.title} />
          </div>
        </header>

        <div className="aspect-[21/9] overflow-hidden rounded-lg mb-8 bg-gray-100">
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="prose prose-lg max-w-none mb-12">
          <p className="text-xl text-gray-700 leading-relaxed mb-6 font-medium">
            {post.excerpt}
          </p>

          <div className="text-gray-800 leading-relaxed space-y-4 whitespace-pre-wrap">
            {post.content}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-8 mb-12">
          <div className="bg-gray-50 rounded-lg p-6">
            <p className="text-sm text-gray-600">
              Published on {formatDate(post.created_at)}
            </p>
          </div>
        </div>

        <CommentSection blogPostId={post.id} />
      </article>
    </div>
  );
}
