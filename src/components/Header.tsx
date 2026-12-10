import { Menu, X, ArrowRight, ShoppingCart, User, LogIn, UserCircle, Package, LogOut } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const { itemCount } = useCart();
  const { user, signOut } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setIsScrolled(currentScrollY > 50);

      if (currentScrollY > 100 && currentScrollY > lastScrollY) {
        setIsHidden(true);
      } else if (currentScrollY < lastScrollY) {
        setIsHidden(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = useNavigate();

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setShowUserDropdown(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await signOut();
    setShowUserDropdown(false);
    navigate('/');
  };

  return (
    <header className={`fixed left-0 right-0 z-50 px-4 transition-all duration-500 ${isHidden ? '-top-32' : 'top-6'}`}>
      <div className={`container mx-auto transition-all duration-500 ${isScrolled ? 'max-w-4xl' : 'max-w-7xl'}`}>
        <div className="bg-white/90 backdrop-blur-md rounded-[40px] border border-gold shadow-[0_4px_12px_rgba(0,0,0,0.05)] px-6 py-3 transition-all duration-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                to="/"
                className="flex items-center gap-3 text-xl lg:text-2xl font-bold text-[#222] tracking-tight hover:text-gold transition-colors duration-300 group"
              >
                <img
                  src="https://res.cloudinary.com/dgxsyq2tf/image/upload/a_-90/v1763655070/ChatGPT_Image_Nov_20_2025_05_10_46_PM_vfummm.png"
                  alt="Cardinal Premiums Logo"
                  className="h-10 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <span>CARDINAL PREMIUMS</span>
              </Link>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => handleNavClick('/')}
                className="text-sm font-medium text-[#222] hover:text-gold transition-all duration-300 tracking-wide"
              >
                Home
              </button>
              <button
                onClick={() => handleNavClick('/shop')}
                className="text-sm font-medium text-[#222] hover:text-gold transition-all duration-300 tracking-wide"
              >
                Shop
              </button>
              <button
                onClick={() => handleNavClick('/gallery')}
                className="text-sm font-medium text-[#222] hover:text-gold transition-all duration-300 tracking-wide"
              >
                Gallery
              </button>
              <button
                onClick={() => handleNavClick('/blog')}
                className="text-sm font-medium text-[#222] hover:text-gold transition-all duration-300 tracking-wide"
              >
                Blog
              </button>
            </nav>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => handleNavClick('/cart')}
                className="hidden md:inline-flex items-center gap-2 p-2 text-[#222] hover:text-gold transition-colors duration-300 relative"
                title="Shopping Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>

              {user ? (
                <div className="hidden md:block relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-2 p-2 text-[#222] hover:text-gold transition-colors duration-300"
                    title="My Account"
                  >
                    <UserCircle className="w-5 h-5" />
                  </button>

                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.email}</p>
                      </div>
                      <button
                        onClick={() => handleNavClick('/profile')}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        My Profile
                      </button>
                      <button
                        onClick={() => handleNavClick('/profile')}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Package className="w-4 h-4" />
                        Order History
                      </button>
                      <div className="border-t border-gray-100 mt-2 pt-2">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="hidden md:inline-flex items-center gap-2 p-2 text-[#222] hover:text-gold transition-colors duration-300"
                  title="Sign In"
                >
                  <LogIn className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={() => handleNavClick('/contact')}
                className="hidden md:inline-flex items-center gap-2 px-6 py-2.5 border-2 border-black rounded-full text-sm font-semibold text-black bg-white hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 tracking-wide"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                className="md:hidden p-2 text-[#222] hover:text-gold transition-colors duration-300"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className="md:hidden pt-4 mt-4 border-t border-gold/20">
              <div className="flex flex-col space-y-3">
                <button
                  onClick={() => handleNavClick('/')}
                  className="text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                >
                  Home
                </button>
                <button
                  onClick={() => handleNavClick('/shop')}
                  className="text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                >
                  Shop
                </button>
                <button
                  onClick={() => handleNavClick('/gallery')}
                  className="text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                >
                  Gallery
                </button>
                <button
                  onClick={() => handleNavClick('/blog')}
                  className="text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                >
                  Blog
                </button>
                <button
                  onClick={() => handleNavClick('/cart')}
                  className="inline-flex items-center gap-2 text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left relative"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Cart
                  {itemCount > 0 && (
                    <span className="ml-2 bg-gold text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </button>
                {user ? (
                  <>
                    <button
                      onClick={() => handleNavClick('/profile')}
                      className="inline-flex items-center gap-2 text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                    >
                      <User className="w-5 h-5" />
                      My Account
                    </button>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="inline-flex items-center gap-2 text-base font-medium text-red-600 hover:text-red-700 transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                    >
                      <LogOut className="w-5 h-5" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setShowAuthModal(true);
                      setMobileMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-2 text-base font-medium text-[#222] hover:text-gold transition-colors duration-300 px-2 py-2 tracking-wide text-left"
                  >
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </button>
                )}
                <button
                  onClick={() => handleNavClick('/contact')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-black rounded-full text-sm font-semibold text-black bg-white hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 tracking-wide mt-2"
                >
                  Contact Us
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
        initialMode="login"
      />
    </header>
  );
}
