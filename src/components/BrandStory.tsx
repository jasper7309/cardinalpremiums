import { useState } from 'react';

export default function BrandStory() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-[450px_1fr] gap-12 items-center">
          <div className="relative h-96 md:h-[500px] w-full md:w-[450px] overflow-hidden">
            <img
              src="https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762948618/ChatGPT_Image_Nov_12_2025_12_55_18_PM_vrhzkx.png"
              alt="Cardinal Premiums craftsmanship"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="space-y-6 md:pr-8 lg:pr-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              Crafted for Excellence. Engineered for Comfort. Built to Outlast.
            </h2>
            <div className="w-16 h-1 bg-gray-900"></div>
            <p className="text-base text-gray-600 leading-relaxed">
              At Cardinal Premiums, every thread reflects our commitment to world-class craftsmanship. We create premium men's underwear using 100% 5-Star Super Combed Cotton — delivering softness, breathability, and durability that polyester-based brands can't compete with.
            </p>

            {isExpanded && (
              <>
                <p className="text-base text-gray-600 leading-relaxed">
                  Our signature pin-needle eyelet fabrics offer refined texture, superior airflow, and all-day comfort that moves naturally with your body. Each material is engineered for performance and longevity, maintaining shape, freshness, and strength wash after wash.
                </p>
                <div className="text-sm text-gray-700 leading-relaxed">
                  <p className="font-semibold mb-3">We uphold strict European quality standards, backed by our precise GSM measurements:</p>
                  <ul className="space-y-1 ml-4">
                    <li>Cardinal Premiums: GSM 160</li>
                    <li>Cardinal Spencer (Pin Needle): GSM 165</li>
                    <li>Cardinal Tex Single Jersey: GSM 160</li>
                    <li>CTP Fine Cotton: GSM 210</li>
                    <li>10 × 2 Drop Needle Fabric: GSM 170</li>
                    <li>5-Star Microskin Boxer with Lycra: GSM 250</li>
                    <li>Air-Tex Polo Fabric: GSM 240</li>
                  </ul>
                </div>
                <p className="text-base text-gray-600 leading-relaxed">
                  This commitment to high-grade cotton engineering ensures every vest, boxer, and polo delivers unparalleled consistency — not just comfort you feel, but premium craftsmanship you trust.
                </p>
                <p className="text-base text-gray-600 leading-relaxed font-medium">
                  Experience the difference. Award-winning quality begins underneath.
                </p>
              </>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-block text-gray-900 font-semibold border-b-2 border-gray-900 hover:border-gray-600 transition-colors duration-200 pb-1"
            >
              {isExpanded ? 'See Less' : 'See More'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
