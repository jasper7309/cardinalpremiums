import { useState, FormEvent } from 'react';
import { Upload, AlertCircle, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { createGalleryImage, updateGalleryImage } from '../services/gallery';
import { GalleryImage, GalleryCategory } from '../types/gallery';

interface GalleryImageFormData {
  image_url: string;
  hover_text: string;
  category: GalleryCategory;
  sort_order: number;
}

interface GalleryImageUploadFormProps {
  onSuccess: () => void;
  existingImage?: GalleryImage;
  onCancel?: () => void;
}

const CATEGORIES: GalleryCategory[] = ['Clean Product Grid', 'On-model Shots', 'Flat Lays', 'Fabric Close-ups'];

export default function GalleryImageUploadForm({ onSuccess, existingImage, onCancel }: GalleryImageUploadFormProps) {
  const [formData, setFormData] = useState<GalleryImageFormData>(
    existingImage || {
      image_url: '',
      hover_text: '',
      category: 'Clean Product Grid',
      sort_order: 0,
    }
  );

  const [errors, setErrors] = useState<Partial<Record<keyof GalleryImageFormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof GalleryImageFormData, string>> = {};

    if (!formData.image_url.trim()) {
      newErrors.image_url = 'Image URL is required';
    } else if (!formData.image_url.startsWith('http')) {
      newErrors.image_url = 'Please enter a valid URL';
    }

    if (!formData.hover_text.trim()) {
      newErrors.hover_text = 'Hover text is required';
    }

    if (!formData.category || !formData.category.trim()) {
      newErrors.category = 'Category is required';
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
      if (existingImage) {
        await updateGalleryImage(existingImage.id, formData);
        setSuccessMessage('Gallery image updated successfully!');
      } else {
        await createGalleryImage(formData);
        setSuccessMessage('Gallery image uploaded successfully!');
        setFormData({
          image_url: '',
          hover_text: '',
          category: 'Clean Product Grid',
          sort_order: 0,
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
          {existingImage ? 'Edit Gallery Image' : 'Add Gallery Image'}
        </h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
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
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Image URL <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            placeholder="https://example.com/image.jpg"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none ${
              errors.image_url ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.image_url && (
            <p className="mt-1 text-sm text-red-600">{errors.image_url}</p>
          )}
          {formData.image_url && formData.image_url.startsWith('http') && (
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="mt-2 text-sm text-[#C5A13E] hover:text-[#B08F35] font-medium"
            >
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          )}
          {showPreview && formData.image_url.startsWith('http') && (
            <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
              <img
                src={formData.image_url}
                alt="Preview"
                className="w-full h-64 object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Invalid+Image+URL';
                }}
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Hover Text <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.hover_text}
            onChange={(e) => setFormData({ ...formData, hover_text: e.target.value })}
            placeholder="e.g., Cardinal Polo Club Boxers Red"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none ${
              errors.hover_text ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.hover_text && (
            <p className="mt-1 text-sm text-red-600">{errors.hover_text}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">This text will appear when users hover over the image</p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as GalleryCategory })}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none ${
              errors.category ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Sort Order
          </label>
          <input
            type="number"
            value={formData.sort_order}
            onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
            min="0"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none"
          />
          <p className="mt-1 text-sm text-gray-500">Lower numbers appear first in the gallery</p>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                {existingImage ? 'Updating...' : 'Uploading...'}
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                {existingImage ? 'Update Image' : 'Upload Image'}
              </>
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border-2 border-gray-300 rounded-full bg-white text-gray-700 font-semibold hover:border-gray-400 transition-all duration-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
