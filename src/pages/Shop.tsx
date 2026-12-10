import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import { Product } from '../types/product';
import { getAllProducts } from '../services/products';

const categories = ['All Products', 'Boxers', 'Vests', 'Polo', 'T-Shirts'];
const sizes = ['All', 'S', 'M', 'L', 'XL', 'XXL'];

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const fetchedProducts = await getAllProducts();
        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const categoryMatch = selectedCategory === 'All Products' || product.category === selectedCategory;
    const sizeMatch = selectedSize === 'All' || product.sizes.includes(selectedSize);
    return categoryMatch && sizeMatch;
  });

  // Shuffle products only when "All Products" is selected for a dynamic mix
  const displayProducts = selectedCategory === 'All Products'
    ? [...filteredProducts].sort(() => Math.random() - 0.5)
    : filteredProducts;

  return (
    <div className="min-h-screen bg-white">
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
      <div className="container mx-auto px-4 pt-32 pb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Shop</h1>
        <p className="text-sm text-gray-600 mb-12">Discover our premium collection</p>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-gray-50 p-6 rounded-lg sticky top-4">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Filters</h2>

              <div className="mb-8">
                <h3 className="text-xs font-semibold text-gray-700 mb-3">Category</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full text-left px-4 py-2 border-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                        selectedCategory === category
                          ? 'bg-gold border-gold text-white'
                          : 'bg-white text-black border-black hover:bg-gold hover:border-gold hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-700 mb-3">Size</h3>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                        selectedSize === size
                          ? 'bg-gold border-gold text-white'
                          : 'bg-white text-black border-black hover:bg-gold hover:border-gold hover:text-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-base mt-4">Loading products...</p>
              </div>
            ) : displayProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => setSelectedProduct(product)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 text-base">No products found matching your filters.</p>
                <button
                  onClick={() => {
                    setSelectedCategory('All Products');
                    setSelectedSize('All');
                  }}
                  className="mt-4 px-6 py-2 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
