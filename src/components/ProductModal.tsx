import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Product } from '../types/product';
import { useCart } from '../contexts/CartContext';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [adding, setAdding] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 10);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div
      className={`fixed inset-0 bg-black z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        isVisible ? 'bg-opacity-50 backdrop-blur-sm' : 'bg-opacity-0'
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto transition-all duration-300 ${
          isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Product Details</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors active:scale-95"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-8">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <div className="bg-gray-100 rounded-lg overflow-hidden min-h-[250px] sm:min-h-[350px]">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <div className="mb-2">
                <span className="inline-block bg-[#C5A13E] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {product.category}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{product.name}</h3>

              <p className="text-3xl sm:text-4xl font-bold text-[#C5A13E] mb-4 sm:mb-6">{product.price}</p>

              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Fabric Details</h4>
                <p className="text-gray-600">{product.fabric}</p>
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Select Size</h4>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-4 py-2 border-2 rounded-full text-sm font-semibold transition-all duration-300 active:scale-95 ${
                        selectedSize === size
                          ? 'bg-gold border-gold text-white'
                          : 'bg-white text-black border-black hover:bg-gray-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={async () => {
                  setAdding(true);
                  await addToCart({
                    product_id: product.id,
                    product_name: product.name,
                    product_price: product.price,
                    product_image_url: product.image_url,
                    size: selectedSize,
                    quantity: 1
                  });
                  setAdding(false);
                }}
                disabled={adding}
                className="w-full py-3 sm:py-4 px-6 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {adding ? 'Adding to Cart...' : 'Add to Cart'}
              </button>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Product Information</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• High-quality fabric construction</li>
                  <li>• Available in multiple sizes</li>
                  <li>• Comfortable fit for everyday wear</li>
                  <li>• Easy care and maintenance</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
