import { Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { Product } from '../types/product';

interface ProductListItemProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onToggleStock: (id: string, inStock: boolean) => void;
}

export default function ProductListItem({ product, onEdit, onDelete, onToggleStock }: ProductListItemProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{product.price}</p>
            </div>

            <div className="flex items-center gap-2">
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  In Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="inline-block px-2 py-1 bg-[#C5A13E] bg-opacity-10 text-[#C5A13E] text-xs font-medium rounded">
              {product.category}
            </span>
            <span className="text-xs text-gray-500">
              Sizes: {product.sizes.join(', ')}
            </span>
          </div>

          <p className="text-xs text-gray-500 mt-2 truncate">{product.fabric}</p>

          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onEdit(product)}
              className="flex items-center gap-1 px-4 py-1.5 border-2 border-blue-600 rounded-full bg-white text-blue-600 text-sm font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>

            <button
              onClick={() => onToggleStock(product.id, !product.in_stock)}
              className="flex items-center gap-1 px-4 py-1.5 border-2 border-gray-600 rounded-full bg-white text-gray-600 text-sm font-semibold hover:bg-gray-600 hover:text-white transition-all duration-300"
            >
              {product.in_stock ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {product.in_stock ? 'Hide' : 'Show'}
            </button>

            <button
              onClick={() => onDelete(product.id)}
              className="flex items-center gap-1 px-4 py-1.5 border-2 border-red-600 rounded-full bg-white text-red-600 text-sm font-semibold hover:bg-red-600 hover:text-white transition-all duration-300"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
