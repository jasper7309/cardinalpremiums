import { useState, FormEvent, useEffect } from 'react';
import { Upload, AlertCircle, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { BlogPost } from '../lib/supabase';
import { createBlogPost, updateBlogPost, generateSlug } from '../services/blog';

interface BlogFormData {
  title: string;
  slug: string;
  excerpt: string;
  image_url: string;
  content: string;
  published: boolean;
}

interface BlogUploadFormProps {
  onSuccess: () => void;
  existingPost?: BlogPost;
  onCancel?: () => void;
}

export default function BlogUploadForm({ onSuccess, existingPost, onCancel }: BlogUploadFormProps) {
  const [formData, setFormData] = useState<BlogFormData>(
    existingPost
      ? {
          title: existingPost.title,
          slug: existingPost.slug,
          excerpt: existingPost.excerpt,
          image_url: existingPost.image_url,
          content: existingPost.content || '',
          published: existingPost.published,
        }
      : {
          title: '',
          slug: '',
          excerpt: '',
          image_url: '',
          content: '',
          published: true,
        }
  );

  const [errors, setErrors] = useState<Partial<Record<keyof BlogFormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [autoGenerateSlug, setAutoGenerateSlug] = useState(!existingPost);

  useEffect(() => {
    if (autoGenerateSlug && formData.title) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(formData.title) }));
    }
  }, [formData.title, autoGenerateSlug]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BlogFormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Blog post title is required';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'URL slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug must only contain lowercase letters, numbers, and hyphens';
    }

    if (!formData.excerpt.trim()) {
      newErrors.excerpt = 'Excerpt is required';
    }

    if (!formData.image_url.trim()) {
      newErrors.image_url = 'Cover image URL is required';
    } else if (!formData.image_url.startsWith('http')) {
      newErrors.image_url = 'Please enter a valid URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (existingPost) {
        await updateBlogPost(existingPost.id, formData);
        setSuccessMessage('Blog post updated successfully!');
      } else {
        await createBlogPost(formData);
        setSuccessMessage('Blog post created successfully!');
        setFormData({
          title: '',
          slug: '',
          excerpt: '',
          image_url: '',
          content: '',
          published: true,
        });
      }

      setShowPreview(false);
      onSuccess();

      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {existingPost ? 'Edit Blog Post' : 'Create New Blog Post'}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-6 py-2 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gray-100 hover:border-gray-700 transition-all duration-300"
          >
            Cancel
          </button>
        )}
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-800">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
            Blog Post Title *
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.title ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., Understanding GSM in Premium Cotton"
            disabled={loading}
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="slug" className="block text-sm font-semibold text-gray-700 mb-2">
            URL Slug *
          </label>
          <input
            type="text"
            id="slug"
            value={formData.slug}
            onChange={(e) => {
              setAutoGenerateSlug(false);
              setFormData((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
            }}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.slug ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="understanding-gsm-in-premium-cotton"
            disabled={loading}
          />
          {errors.slug && <p className="mt-1 text-sm text-red-600">{errors.slug}</p>}
          <p className="mt-1 text-xs text-gray-500">
            This will be the URL: /blog/{formData.slug || 'your-slug-here'}
          </p>
        </div>

        <div>
          <label htmlFor="excerpt" className="block text-sm font-semibold text-gray-700 mb-2">
            Excerpt *
          </label>
          <textarea
            id="excerpt"
            value={formData.excerpt}
            onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
            rows={3}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all resize-none ${
              errors.excerpt ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="A brief description of the blog post (2-3 sentences)"
            disabled={loading}
          />
          {errors.excerpt && <p className="mt-1 text-sm text-red-600">{errors.excerpt}</p>}
        </div>

        <div>
          <label htmlFor="image_url" className="block text-sm font-semibold text-gray-700 mb-2">
            Cover Image URL (Cloudinary) *
          </label>
          <input
            type="text"
            id="image_url"
            value={formData.image_url}
            onChange={(e) => setFormData((prev) => ({ ...prev, image_url: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.image_url ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://res.cloudinary.com/..."
            disabled={loading}
          />
          {errors.image_url && <p className="mt-1 text-sm text-red-600">{errors.image_url}</p>}

          {formData.image_url && formData.image_url.startsWith('http') && (
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="mt-2 px-4 py-1.5 border-2 border-[#C5A13E] rounded-full bg-white text-[#C5A13E] text-sm font-semibold hover:bg-[#C5A13E] hover:text-white transition-all duration-300 flex items-center gap-1"
            >
              <ImageIcon className="w-4 h-4" />
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          )}

          {showPreview && formData.image_url && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <img
                src={formData.image_url}
                alt="Preview"
                className="w-full max-w-2xl mx-auto rounded-lg"
                onError={() => setShowPreview(false)}
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="content" className="block text-sm font-semibold text-gray-700 mb-2">
            Content (Optional)
          </label>
          <textarea
            id="content"
            value={formData.content}
            onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
            rows={10}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all resize-none"
            placeholder="Full blog post content (you can use plain text or HTML)"
            disabled={loading}
          />
          <p className="mt-1 text-xs text-gray-500">
            This field is optional. You can add the full blog content here or leave it for later.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="published"
            checked={formData.published}
            onChange={(e) => setFormData((prev) => ({ ...prev, published: e.target.checked }))}
            className="w-5 h-5 text-[#C5A13E] border-gray-300 rounded focus:ring-[#C5A13E]"
            disabled={loading}
          />
          <label htmlFor="published" className="text-sm font-semibold text-gray-700">
            Publish this blog post
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 px-6 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Upload className="w-5 h-5" />
          {loading ? 'Saving...' : existingPost ? 'Update Blog Post' : 'Create Blog Post'}
        </button>
      </form>
    </div>
  );
}
