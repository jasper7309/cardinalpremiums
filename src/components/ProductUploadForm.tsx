import { useState, FormEvent } from 'react';
import { Upload, AlertCircle, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { createProduct, updateProduct } from '../services/products';

interface ProductFormData {
  name: string;
  price: string;
  image_url: string;
  secondary_image_url?: string;
  category: string;
  sizes: string[];
  fabric: string;
  in_stock: boolean;
}

interface ProductUploadFormProps {
  onSuccess: () => void;
  existingProduct?: ProductFormData & { id: string };
  onCancel?: () => void;
}

const CATEGORIES = ['Boxers', 'Vests', 'Polo', 'T-Shirts', 'Underwear'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductUploadForm({ onSuccess, existingProduct, onCancel }: ProductUploadFormProps) {
  const [formData, setFormData] = useState<ProductFormData>(
    existingProduct || {
      name: '',
      price: '',
      image_url: '',
      secondary_image_url: '',
      category: CATEGORIES[0],
      sizes: [],
      fabric: '',
      in_stock: true,
    }
  );

  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showSecondaryPreview, setShowSecondaryPreview] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    }

    if (!formData.image_url.trim()) {
      newErrors.image_url = 'Image URL is required';
    } else if (!formData.image_url.startsWith('http')) {
      newErrors.image_url = 'Please enter a valid URL';
    }

    if (formData.secondary_image_url && formData.secondary_image_url.trim() && !formData.secondary_image_url.startsWith('http')) {
      newErrors.secondary_image_url = 'Please enter a valid URL';
    }

    if (!formData.category || !formData.category.trim()) {
      newErrors.category = 'Category is required';
    }

    if (formData.sizes.length === 0) {
      newErrors.sizes = 'Please select at least one size';
    }

    if (!formData.fabric.trim()) {
      newErrors.fabric = 'Fabric details are required';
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
      if (existingProduct) {
        await updateProduct(existingProduct.id, formData);
        setSuccessMessage('Product updated successfully!');
      } else {
        await createProduct(formData);
        setSuccessMessage('Product uploaded successfully!');
        setFormData({
          name: '',
          price: '',
          image_url: '',
          secondary_image_url: '',
          category: CATEGORIES[0],
          sizes: [],
          fabric: '',
          in_stock: true,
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

  const handleSizeToggle = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  };

  const formatPrice = (value: string) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    if (numericValue) {
      return `₦${parseInt(numericValue).toLocaleString()}`;
    }
    return '';
  };

  const handlePriceChange = (value: string) => {
    setFormData(prev => ({ ...prev, price: formatPrice(value) }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {existingProduct ? 'Edit Product' : 'Upload New Product'}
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
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
            Product Name *
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., Cardinal Polo Club Boxers"
            disabled={loading}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
            Price *
          </label>
          <input
            type="text"
            id="price"
            value={formData.price}
            onChange={(e) => handlePriceChange(e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.price ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="10000"
            disabled={loading}
          />
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="image_url" className="block text-sm font-semibold text-gray-700 mb-2">
            Image URL (Cloudinary) *
          </label>
          <input
            type="text"
            id="image_url"
            value={formData.image_url}
            onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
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
                className="w-full max-w-xs mx-auto rounded-lg"
                onError={() => setShowPreview(false)}
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="secondary_image_url" className="block text-sm font-semibold text-gray-700 mb-2">
            Secondary Image URL (Cloudinary)
          </label>
          <input
            type="text"
            id="secondary_image_url"
            value={formData.secondary_image_url || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, secondary_image_url: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.secondary_image_url ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://res.cloudinary.com/... (Optional - displays on hover)"
            disabled={loading}
          />
          {errors.secondary_image_url && <p className="mt-1 text-sm text-red-600">{errors.secondary_image_url}</p>}

          {formData.secondary_image_url && formData.secondary_image_url.startsWith('http') && (
            <button
              type="button"
              onClick={() => setShowSecondaryPreview(!showSecondaryPreview)}
              className="mt-2 px-4 py-1.5 border-2 border-[#C5A13E] rounded-full bg-white text-[#C5A13E] text-sm font-semibold hover:bg-[#C5A13E] hover:text-white transition-all duration-300 flex items-center gap-1"
            >
              <ImageIcon className="w-4 h-4" />
              {showSecondaryPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          )}

          {showSecondaryPreview && formData.secondary_image_url && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <img
                src={formData.secondary_image_url}
                alt="Secondary Preview"
                className="w-full max-w-xs mx-auto rounded-lg"
                onError={() => setShowSecondaryPreview(false)}
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
            Category *
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.category ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={loading}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Available Sizes *
          </label>
          <div className="flex flex-wrap gap-3">
            {SIZES.map(size => (
              <button
                key={size}
                type="button"
                onClick={() => handleSizeToggle(size)}
                disabled={loading}
                className={`px-6 py-2.5 border-2 rounded-full font-semibold transition-all ${
                  formData.sizes.includes(size)
                    ? 'bg-gold border-gold text-white'
                    : 'bg-white border-black text-black hover:bg-gray-50'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          {errors.sizes && <p className="mt-2 text-sm text-red-600">{errors.sizes}</p>}
        </div>

        <div>
          <label htmlFor="fabric" className="block text-sm font-semibold text-gray-700 mb-2">
            Fabric Details *
          </label>
          <input
            type="text"
            id="fabric"
            value={formData.fabric}
            onChange={(e) => setFormData(prev => ({ ...prev, fabric: e.target.value }))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none transition-all ${
              errors.fabric ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., Premium Quality | GSM 250"
            disabled={loading}
          />
          {errors.fabric && <p className="mt-1 text-sm text-red-600">{errors.fabric}</p>}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="in_stock"
            checked={formData.in_stock}
            onChange={(e) => setFormData(prev => ({ ...prev, in_stock: e.target.checked }))}
            className="w-5 h-5 text-[#C5A13E] border-gray-300 rounded focus:ring-[#C5A13E]"
            disabled={loading}
          />
          <label htmlFor="in_stock" className="text-sm font-semibold text-gray-700">
            Product is in stock
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 px-6 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Upload className="w-5 h-5" />
          {loading ? 'Saving...' : existingProduct ? 'Update Product' : 'Upload Product'}
        </button>
      </form>
    </div>
  );
}
