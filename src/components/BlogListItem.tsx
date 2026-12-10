import { Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { BlogPost } from '../lib/supabase';

interface BlogListItemProps {
  post: BlogPost;
  onEdit: (post: BlogPost) => void;
  onDelete: (id: string) => void;
  onTogglePublished: (id: string, published: boolean) => void;
  deleteConfirm: string | null;
}

export default function BlogListItem({
  post,
  onEdit,
  onDelete,
  onTogglePublished,
  deleteConfirm,
}: BlogListItemProps) {
  const isDeleteConfirm = deleteConfirm === post.id;

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 p-6 border border-gray-100">
      <div className="flex gap-6">
        <div className="flex-shrink-0">
          <img
            src={post.image_url}
            alt={post.title}
            className="w-32 h-24 object-cover rounded-lg"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">
                {post.title}
              </h3>
              <p className="text-sm text-gray-500 mb-2">
                Slug: <span className="font-mono text-[#C5A13E]">/blog/{post.slug}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => onTogglePublished(post.id, !post.published)}
                className={`p-2 rounded-full transition-all ${
                  post.published
                    ? 'bg-green-100 text-green-600 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={post.published ? 'Published' : 'Unpublished'}
              >
                {post.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-4 line-clamp-2">{post.excerpt}</p>

          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Created: {new Date(post.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(post)}
                className="px-4 py-2 border-2 border-[#C5A13E] rounded-full bg-white text-[#C5A13E] text-sm font-semibold hover:bg-[#C5A13E] hover:text-white transition-all duration-300 flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>

              <button
                onClick={() => onDelete(post.id)}
                className={`px-4 py-2 border-2 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                  isDeleteConfirm
                    ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                    : 'border-red-600 bg-white text-red-600 hover:bg-red-50'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                {isDeleteConfirm ? 'Confirm' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
