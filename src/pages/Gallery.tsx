import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAllProducts } from '../services/products';
import { getAllGalleryImages } from '../services/gallery';
import { Product } from '../types/product';
import { GalleryImage as DBGalleryImage, GalleryCategory as DBGalleryCategory } from '../types/gallery';

type GalleryCategory = 'All Photos' | 'Clean Product Grid' | 'On-model Shots' | 'Flat Lays' | 'Fabric Close-ups';

interface DisplayGalleryImage {
  id: string;
  url: string;
  hoverText: string;
  category: GalleryCategory;
  createdAt: string;
  sortOrder: number;
}

const categories: GalleryCategory[] = [
  'All Photos',
  'Clean Product Grid',
  'On-model Shots',
  'Flat Lays',
  'Fabric Close-ups'
];

export default function Gallery() {
  const [galleryImages, setGalleryImages] = useState<DisplayGalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All Photos');
  const [lightboxImage, setLightboxImage] = useState<DisplayGalleryImage | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadGalleryData() {
      setLoading(true);
      try {
        const dbImages = await getAllGalleryImages();

        if (dbImages.length > 0) {
          const displayImages: DisplayGalleryImage[] = dbImages.map(img => ({
            id: img.id,
            url: img.image_url,
            hoverText: img.hover_text,
            category: img.category as GalleryCategory,
            createdAt: img.created_at,
            sortOrder: img.sort_order
          }));
          setGalleryImages(displayImages);
        } else {
          const products = await getAllProducts();
          const fallbackImages = generateFallbackImages(products);
          setGalleryImages(fallbackImages);
        }
      } catch (error) {
        console.error('Error loading gallery:', error);
        try {
          const products = await getAllProducts();
          const fallbackImages = generateFallbackImages(products);
          setGalleryImages(fallbackImages);
        } catch (fallbackError) {
          console.error('Error loading fallback images:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    }

    loadGalleryData();
  }, []);

  const generateFallbackImages = (products: Product[]): DisplayGalleryImage[] => {
    const images: DisplayGalleryImage[] = [];
    const now = new Date().toISOString();

    products.forEach((product, index) => {
      images.push({
        id: `${product.id}-primary`,
        url: product.image_url,
        hoverText: product.name,
        category: 'Clean Product Grid',
        createdAt: now,
        sortOrder: index * 10
      });

      if (product.secondary_image_url) {
        images.push({
          id: `${product.id}-secondary`,
          url: product.secondary_image_url,
          hoverText: product.name,
          category: 'On-model Shots',
          createdAt: now,
          sortOrder: index * 10 + 1
        });
      }

      images.push({
        id: `${product.id}-flat`,
        url: product.image_url,
        hoverText: product.name,
        category: 'Flat Lays',
        createdAt: now,
        sortOrder: index * 10 + 2
      });

      images.push({
        id: `${product.id}-fabric`,
        url: product.image_url,
        hoverText: product.name,
        category: 'Fabric Close-ups',
        createdAt: now,
        sortOrder: index * 10 + 3
      });
    });

    return images;
  };

  const filteredImages = selectedCategory === 'All Photos'
    ? [...galleryImages].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
    : [...galleryImages]
        .filter(img => img.category === selectedCategory)
        .sort((a, b) => {
          if (a.sortOrder !== b.sortOrder) {
            return a.sortOrder - b.sortOrder;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

  const openLightbox = (image: DisplayGalleryImage) => {
    const index = filteredImages.findIndex(img => img.id === image.id);
    setLightboxIndex(index);
    setLightboxImage(image);
  };

  const closeLightbox = () => {
    setLightboxImage(null);
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev'
      ? (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
      : (lightboxIndex + 1) % filteredImages.length;

    setLightboxIndex(newIndex);
    setLightboxImage(filteredImages[newIndex]);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxImage) return;

      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox('prev');
      if (e.key === 'ArrowRight') navigateLightbox('next');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImage, lightboxIndex]);

  return (
    <div className="min-h-screen bg-white">
      <div
        className="relative h-[60vh] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iI0M1QTEzRSIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-20"></div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Our Gallery
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
            A curated showcase of the world-class, zero-polyester cotton essentials that define Cardinal Premiums.
          </p>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 border-2 ${
                  selectedCategory === category
                    ? 'bg-gold border-gold text-white shadow-lg scale-105'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-gold hover:text-gold hover:bg-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
            <p className="text-gray-500 text-lg mt-4">Loading gallery...</p>
          </div>
        ) : filteredImages.length > 0 ? (
          <div className="grid grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {filteredImages.map((image) => (
              <div
                key={image.id}
                onClick={() => openLightbox(image)}
                className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
              >
                <img
                  src={image.url}
                  alt={image.hoverText}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-semibold text-sm truncate">
                      {image.hoverText}
                    </h3>
                    <p className="text-gray-300 text-xs mt-1">{image.category}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">No images available for this category.</p>
            <button
              onClick={() => setSelectedCategory('All Photos')}
              className="mt-4 px-6 py-2 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
            >
              View All Photos
            </button>
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-800 py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Love What You See?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Experience the premium quality and exceptional comfort of Cardinal Premiums. Browse our full collection and find your perfect fit.
          </p>
          <button
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gold text-white rounded-full font-semibold text-lg hover:bg-[#B08F35] transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            <ShoppingBag className="w-6 h-6" />
            Shop Now
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors duration-300 z-10"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              navigateLightbox('prev');
            }}
            className="absolute left-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors duration-300 z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              navigateLightbox('next');
            }}
            className="absolute right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors duration-300 z-10"
            aria-label="Next image"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          <div
            className="max-w-6xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImage.url}
              alt={lightboxImage.hoverText}
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
            />
            <div className="mt-6 text-center">
              <h3 className="text-white text-xl font-semibold">{lightboxImage.hoverText}</h3>
              <p className="text-gray-400 text-sm mt-2">{lightboxImage.category}</p>
              <p className="text-gray-500 text-xs mt-2">
                {lightboxIndex + 1} / {filteredImages.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
