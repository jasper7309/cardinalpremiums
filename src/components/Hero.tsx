import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative h-screen min-h-[700px] bg-black overflow-hidden">
      <div className="container mx-auto h-full">
        <div className="grid lg:grid-cols-2 gap-8 h-full items-center">
          <div className="relative z-20 px-6 lg:px-12 text-left pt-32 md:pt-0" style={{ transform: 'translateY(0%)' }}>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mb-4 leading-tight animate-fadeIn uppercase" style={{ fontFamily: 'Helvetica Neue, Montserrat, sans-serif', letterSpacing: '1.5px' }}>
              THE WORLD'S BEST COTTON UNDERWEAR BRAND
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-gray-300 mb-8 font-normal leading-relaxed max-w-lg animate-fadeIn-delay-1" style={{ fontFamily: 'Helvetica Neue, Montserrat, sans-serif', letterSpacing: '0.3px' }}>
              Award-Winning Men's Underwear Crafted from 100% Super-Combed Cotton. Zero Polyester. Built to European Quality Standards.
            </p>
            <a
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 border-2 border-white rounded-full text-xs font-semibold text-white bg-transparent hover:bg-gold hover:border-gold hover:text-black transition-all duration-300 tracking-wide uppercase"
            >
              SHOP NOW →
            </a>
          </div>

          <div className="relative h-full min-h-[400px] lg:min-h-full flex items-center justify-center">
            {/* Geometric Pattern Design */}
            <div className="absolute inset-0 overflow-hidden">
              {/* Large Circle - Top Right */}
              <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full border-2 border-gold/20 animate-pulse" style={{ animationDuration: '4s' }}></div>

              {/* Medium Circle - Center */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-gradient-to-br from-gold/10 to-transparent animate-fadeIn-delay-1"></div>

              {/* Small Circle - Bottom Left */}
              <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full border border-white/10 animate-fadeIn-delay-2"></div>

              {/* Diagonal Lines */}
              <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-gold/30 to-transparent"></div>
              <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

              {/* Square Elements */}
              <div className="absolute top-1/4 right-1/4 w-32 h-32 border border-gold/30 rotate-45 animate-fadeIn"></div>
              <div className="absolute bottom-1/4 right-1/3 w-20 h-20 bg-gold/5 rotate-12 animate-fadeIn-delay-1"></div>

              {/* Gradient Orbs */}
              <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-gold/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }}></div>
              <div className="absolute bottom-1/3 left-1/4 w-56 h-56 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>

              {/* Horizontal Accent Lines */}
              <div className="absolute top-1/3 right-0 w-1/2 h-px bg-gradient-to-l from-gold/40 to-transparent animate-fadeIn-delay-2"></div>
              <div className="absolute bottom-1/3 right-0 w-2/3 h-px bg-gradient-to-l from-white/20 to-transparent animate-fadeIn-delay-1"></div>
            </div>

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/10 to-black/80 lg:to-black z-15 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
