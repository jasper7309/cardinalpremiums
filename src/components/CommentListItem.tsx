import { Check, X, Trash2 } from 'lucide-react';
import { BlogComment } from '../services/comments';

interface CommentListItemProps {
  comment: BlogComment;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
  deleteConfirm: string | null;
}

export default function CommentListItem({
  comment,
  onApprove,
  onReject,
  onDelete,
  deleteConfirm,
}: CommentListItemProps) {
  const isDeleteConfirm = deleteConfirm === comment.id;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 p-6 border border-gray-100">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-[#C5A13E] rounded-full flex items-center justify-center text-white font-bold text-sm">
              {comment.author_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">{comment.author_name}</h3>
              <p className="text-xs text-gray-500">{comment.author_email}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mb-2">
            On: <span className="font-semibold text-[#C5A13E]">{comment.blog_post_title}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${
              comment.approved
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {comment.approved ? 'Approved' : 'Pending'}
          </span>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {comment.comment_text}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500">{formatDate(comment.created_at)}</div>

        <div className="flex items-center gap-2">
          {!comment.approved && (
            <button
              onClick={() => onApprove(comment.id)}
              className="px-4 py-2 border-2 border-green-600 rounded-full bg-white text-green-600 text-sm font-semibold hover:bg-green-600 hover:text-white transition-all duration-300 flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Approve
            </button>
          )}

          {comment.approved && (
            <button
              onClick={() => onReject(comment.id)}
              className="px-4 py-2 border-2 border-yellow-600 rounded-full bg-white text-yellow-600 text-sm font-semibold hover:bg-yellow-600 hover:text-white transition-all duration-300 flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Unapprove
            </button>
          )}

          <button
            onClick={() => onDelete(comment.id)}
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
  );
}
