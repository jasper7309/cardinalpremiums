import { ShoppingCart, Info } from 'lucide-react';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';
import { useState, useEffect } from 'react';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [secondaryImageLoaded, setSecondaryImageLoaded] = useState(false);

  useEffect(() => {
    if (product.secondary_image_url) {
      const img = new Image();
      img.onload = () => setSecondaryImageLoaded(true);
      img.onerror = () => setSecondaryImageLoaded(false);
      img.src = product.secondary_image_url;
    }
  }, [product.secondary_image_url]);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setAdding(true);

    await addToCart({
      product_id: product.id,
      product_name: product.name,
      product_price: product.price,
      product_image_url: product.image_url,
      size: product.sizes[0],
      quantity: 1
    });

    setAdding(false);
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick();
  };

  const showSecondaryImage = isHovering && product.secondary_image_url && secondaryImageLoaded;

  return (
    <div className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div
        onClick={onClick}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        className="relative h-64 sm:h-80 overflow-hidden bg-gray-100 cursor-pointer"
      >
        <img
          src={product.image_url}
          alt={product.name}
          className={`absolute inset-0 w-full h-full object-contain group-hover:scale-105 transition-all duration-500 ${
            showSecondaryImage ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {product.secondary_image_url && (
          <img
            src={product.secondary_image_url}
            alt={`${product.name} - alternate view`}
            className={`absolute inset-0 w-full h-full object-contain group-hover:scale-105 transition-all duration-500 ${
              showSecondaryImage ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>

      <div className="p-3 sm:p-5">
        <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-1 sm:mb-2 line-clamp-2">{product.name}</h3>
        <p className="text-xs text-gray-600 mb-2 sm:mb-3 line-clamp-1">{product.fabric}</p>
        <p className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">{product.price}</p>

        <div className="flex gap-1.5 sm:gap-2">
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="flex-1 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-4 border-2 border-black text-black text-xs sm:text-sm font-semibold rounded-full hover:bg-gold hover:border-gold hover:text-white active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <span className="hidden xs:inline">{adding ? 'Adding...' : 'Add to Cart'}</span>
            <span className="xs:hidden">{adding ? '...' : 'Add'}</span>
          </button>

          <button
            onClick={handleViewDetails}
            className="flex-shrink-0 w-10 h-10 sm:w-auto sm:h-auto sm:p-3 flex items-center justify-center border-2 border-black text-black rounded-full hover:bg-gold hover:border-gold hover:text-white active:scale-95 transition-all duration-300"
            title="View Details"
          >
            <Info className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
