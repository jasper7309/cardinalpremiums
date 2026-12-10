import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const collections = [
  {
    id: 1,
    title: 'Classic Comfort',
    subtitle: 'Vests',
    description: 'Timeless essentials for everyday confidence.',
    image: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762781398/ChatGPT_Image_Nov_10_2025_02_29_36_PM_eoyd1d.png',
  },
  {
    id: 2,
    title: 'Active Motion',
    subtitle: 'Boxers',
    description: 'Performance meets comfort in every movement.',
    image: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762427339/ChatGPT_Image_Nov_6_2025_12_08_37_PM_a8ljpq.png',
  },
  {
    id: 3,
    title: 'Signature Cotton Series',
    subtitle: 'T-Shirts',
    description: 'Premium basics that elevate your wardrobe.',
    image: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1763133465/3_in_1_Cardinal_Premiums_cw6zox.png',
  },
];

export default function FeaturedCollections() {
  const navigate = useNavigate();
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Explore Our Collections.
          </h2>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Discover premium essentials designed for the modern man.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {collections.map((collection) => (
            <div
              key={collection.id}
              className="group bg-white overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
            >
              <div className="relative h-80 overflow-hidden">
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-60"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <p className="text-xs uppercase tracking-wider mb-2 opacity-90">
                    {collection.subtitle}
                  </p>
                  <h3 className="text-xl font-bold mb-2">{collection.title}</h3>
                </div>
              </div>

              <div className="p-6">
                <p className="text-sm text-gray-600 mb-6">{collection.description}</p>
                <button
                  onClick={() => {
                    navigate('/shop');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 border-2 border-black rounded-full text-xs font-semibold text-black bg-white hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
