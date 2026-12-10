import { Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import { GalleryImage } from '../types/gallery';

interface GalleryImageListItemProps {
  image: GalleryImage;
  onEdit: (image: GalleryImage) => void;
  onDelete: (id: string) => void;
  deleteConfirm: string | null;
}

export default function GalleryImageListItem({ image, onEdit, onDelete, deleteConfirm }: GalleryImageListItemProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
          <img
            src={image.image_url}
            alt={image.hover_text}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/150?text=Image+Error';
            }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900">{image.hover_text}</h3>
              <p className="text-sm text-gray-600 mt-1">Sort Order: {image.sort_order}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="inline-block px-3 py-1 bg-[#C5A13E] bg-opacity-10 text-[#C5A13E] text-xs font-medium rounded-full">
              {image.category}
            </span>
          </div>

          {image.created_at && (
            <p className="text-xs text-gray-500 mt-2">
              Added {new Date(image.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </p>
          )}

          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onEdit(image)}
              className="flex items-center gap-1 px-4 py-1.5 border-2 border-blue-600 rounded-full bg-white text-blue-600 text-sm font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>

            <button
              onClick={() => onDelete(image.id)}
              className={`flex items-center gap-1 px-4 py-1.5 border-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                deleteConfirm === image.id
                  ? 'border-red-700 bg-red-700 text-white'
                  : 'border-red-600 bg-white text-red-600 hover:bg-red-600 hover:text-white'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleteConfirm === image.id ? 'Confirm Delete' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
