import { Award, Shield, Heart } from 'lucide-react';

const values = [
  {
    icon: Award,
    text: 'Made with care.',
  },
  {
    icon: Shield,
    text: 'Designed for confidence.',
  },
  {
    icon: Heart,
    text: 'Trusted for comfort.',
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 bg-gray-100">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            {values.map((value, index) => (
              <div key={index} className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 flex items-center justify-center bg-gray-900 text-white rounded-full">
                  <value.icon className="w-8 h-8" />
                </div>
                <p className="text-lg font-medium text-gray-900">{value.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-16">
            <blockquote className="text-2xl md:text-3xl font-light text-gray-800 italic leading-relaxed">
              "Premium quality that you can feel from the first wear."
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
