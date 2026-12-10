import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

const quickLinks = [
  { name: 'Shop', href: '/shop' },
  { name: 'Collections', href: '/shop' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

const supportLinks = [
  { name: 'Shipping Info', href: '#' },
  { name: 'Returns & Exchanges', href: '#' },
  { name: 'Size Guide', href: '#' },
  { name: 'Care Instructions', href: '#' },
  { name: 'FAQs', href: '#' },
];

const socialLinks = [
  { name: 'Instagram', icon: Instagram, href: 'https://instagram.com/cardinalohams1', color: 'hover:text-pink-400' },
  { name: 'Facebook', icon: Facebook, href: 'https://facebook.com/cardinalohams', color: 'hover:text-blue-400' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="https://res.cloudinary.com/dgxsyq2tf/image/upload/a_-90/v1763655070/ChatGPT_Image_Nov_20_2025_05_10_46_PM_vfummm.png"
                  alt="Cardinal Premiums Logo"
                  className="h-10 w-auto object-contain"
                />
                <h3 className="text-base font-bold tracking-tight">Cardinal Premiums</h3>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">
                Premium 100% cotton underwear for men. Experience unmatched comfort, breathability, and durability.
              </p>
            </div>

            <div>
              <h4 className="text-[#D4AF37] text-sm font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-gray-400 hover:text-white transition-colors duration-200 text-xs"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[#D4AF37] text-sm font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                {supportLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors duration-200 text-xs"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[#D4AF37] text-sm font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-gray-400 text-xs">
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  <a href="mailto:cardinalohamsltd@gmail.com" className="hover:text-white transition-colors duration-200">
                    cardinalohamsltd@gmail.com
                  </a>
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-xs">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <a href="https://wa.me/2347047173723" className="hover:text-white transition-colors duration-200">
                    +234 704 717 3723 (WhatsApp)
                  </a>
                </li>
                <li className="flex items-center gap-2 text-gray-400 text-xs">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <a href="tel:+2347081248351" className="hover:text-white transition-colors duration-200">
                    +234 708 124 8351 (Calls)
                  </a>
                </li>
                <li className="flex items-start gap-2 text-gray-400 text-xs">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>44 Docemu Street, Idumota, Lagos Island</span>
                </li>
              </ul>

              <div className="flex items-center gap-3 mt-6">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-gray-400 ${social.color} transition-colors duration-200`}
                      aria-label={social.name}
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {currentYear} Cardinal Premiums. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                to="/privacy"
                className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
