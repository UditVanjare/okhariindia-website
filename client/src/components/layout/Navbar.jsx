import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  LogOut,
  LayoutDashboard,
  Package,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { fetchPublicSettings } from '../../api/settings.js';
import NavbarSearch from './NavbarSearch.jsx';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const navigate = useNavigate();

  const [announcement, setAnnouncement] = useState('🌿 Pure & Natural Spices · Free delivery across India on orders above ₹999');
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    fetchPublicSettings()
      .then((res) => {
        if (res?.data) {
          if (res.data.announcementText) {
            setAnnouncement(res.data.announcementText);
          }
          if (res.data.showAnnouncement !== undefined) {
            setShowAnnouncement(res.data.showAnnouncement);
          }
        }
      })
      .catch(() => {});

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsUserDropdownOpen(false);
    navigate('/');
  };

  const categories = [
    { name: 'Spices (मसाले)', slug: 'spices', desc: 'Stone-ground pure Indian spices' },
    { name: 'Makhana (मखाना)', slug: 'makhana', desc: 'Crisp roasted artisanal fox nuts' },
    { name: 'Tea & Chai (चाय)', slug: 'tea', desc: 'Single-estate Assam & kadak spices' },
    { name: 'Wellness (आरोग्य)', slug: 'wellness', desc: 'Moringa & Ayurvedic botanicals' },
    { name: 'Premium (इलायची/केसर)', slug: 'premium', desc: '8mm+ Cardamom & Royal Saffron' },
    { name: 'Natural Water (जल)', slug: 'water', desc: 'Himalayan mineral spring water' },
  ];

  return (
    <>
      {/* Announcement Bar */}
      {showAnnouncement && announcement && (
        <div className="bg-brand-forest text-brand-cream text-xs py-2 px-4 text-center font-medium border-b border-brand-forest-dark flex items-center justify-center gap-2 transition-all">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold animate-pulse shrink-0" />
          <span>{announcement}</span>
        </div>
      )}

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-brand-cream/95 backdrop-blur-md shadow-md py-3'
            : 'bg-brand-cream py-4 border-b border-brand-subtle'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 -ml-2 rounded-md text-brand-forest hover:bg-brand-cream-alt transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Left Cluster: Brand Logo, Search Bar, and Desktop Navigation */}
            <div className="flex items-center gap-4 sm:gap-6 xl:gap-8 flex-1 mr-4">
              {/* Brand Logo & Tagline */}
              <Link to="/" className="flex flex-col items-start shrink-0 group py-0.5">
                <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-brand-forest group-hover:text-brand-forest-dark transition-colors leading-none">
                  OKHARI<span className="text-brand-gold">INDIA</span>
                </span>
                <span className="font-hindi text-[11px] sm:text-xs text-brand-gold font-semibold tracking-wider mt-1 whitespace-nowrap">
                  स्वाद भी, सेहत भी, संस्कार भी
                </span>
              </Link>

              {/* Real Interactive Search Bar on Navbar (Right from Logo) */}
              <div className="hidden sm:block">
                <NavbarSearch />
              </div>

              {/* Desktop Navigation Links */}
              <nav className="hidden lg:flex items-center space-x-5 xl:space-x-7">
                <NavLink
                  to="/shop"
                  className={({ isActive }) =>
                    `text-sm font-semibold transition-colors py-2 ${
                      isActive ? 'text-brand-gold' : 'text-brand-forest hover:text-brand-gold'
                    }`
                  }
                >
                  Our Products
                </NavLink>

                {/* Categories - Navigates directly to dedicated /categories page (no hover popup) */}
                <NavLink
                  to="/categories"
                  className={({ isActive }) =>
                    `text-sm font-semibold transition-colors py-2 ${
                      isActive ? 'text-brand-gold' : 'text-brand-forest hover:text-brand-gold'
                    }`
                  }
                >
                  Categories
                </NavLink>

                <NavLink
                  to="/our-story"
                  className={({ isActive }) =>
                    `text-sm font-semibold transition-colors ${
                      isActive ? 'text-brand-gold' : 'text-brand-forest hover:text-brand-gold'
                    }`
                  }
                >
                  Our Story
                </NavLink>

                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `text-sm font-semibold transition-colors ${
                      isActive ? 'text-brand-gold' : 'text-brand-forest hover:text-brand-gold'
                    }`
                  }
                >
                  Contact
                </NavLink>
              </nav>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
              {/* Mobile Search Trigger (< sm) */}
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="sm:hidden p-2 rounded-full text-brand-forest hover:bg-brand-cream-alt transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* User Account Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="p-2 rounded-full text-brand-forest hover:bg-brand-cream-alt transition-colors flex items-center gap-1"
                  aria-label="Account menu"
                >
                  <User className="w-5 h-5" />
                  {isAuthenticated && (
                    <span className="hidden md:inline-block text-xs font-semibold max-w-[80px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                  )}
                </button>

                {isUserDropdownOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-premium border border-brand-subtle py-2 z-50 animate-in fade-in slide-in-from-top-1"
                    onMouseLeave={() => setIsUserDropdownOpen(false)}
                  >
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-2 border-b border-brand-subtle/70">
                          <p className="text-xs font-bold text-brand-forest truncate">{user.name}</p>
                          <p className="text-[11px] text-ink-secondary truncate">{user.email}</p>
                          {isAdmin && (
                            <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider text-white bg-brand-forest px-2 py-0.5 rounded">
                              Admin
                            </span>
                          )}
                        </div>

                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-brand-gold hover:bg-brand-cream transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            <span>Admin Portal</span>
                          </Link>
                        )}

                        <Link
                          to="/account/orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-ink-primary hover:bg-brand-cream transition-colors"
                        >
                          <Package className="w-4 h-4 text-ink-secondary" />
                          <span>My Orders</span>
                        </Link>

                        <Link
                          to="/account"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-ink-primary hover:bg-brand-cream transition-colors"
                        >
                          <User className="w-4 h-4 text-ink-secondary" />
                          <span>Profile & Addresses</span>
                        </Link>

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors border-t border-brand-subtle/50 mt-1"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-2 text-xs text-ink-secondary border-b border-brand-subtle/60">
                          Welcome to OKHARIINDIA
                        </div>
                        <Link
                          to="/login"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-semibold text-brand-forest hover:bg-brand-cream transition-colors"
                        >
                          Sign In
                        </Link>
                        <Link
                          to="/register"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-semibold text-brand-gold hover:bg-brand-cream transition-colors"
                        >
                          Create Account
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Clickable Cart with Name on Right side (navigates to full-screen /cart window) */}
              <Link
                to="/cart"
                className="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl text-brand-forest hover:text-brand-gold hover:bg-brand-cream-alt transition-colors font-semibold text-sm group"
                aria-label="View shopping cart"
              >
                <div className="relative flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2.5 bg-brand-gold text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs">
                      {totalItems}
                    </span>
                  )}
                </div>
                <span className="font-semibold text-sm tracking-wide">
                  Cart
                </span>
              </Link>
            </div>
          </div>

          {/* Mobile Search Input Row (< sm) */}
          {isMobileSearchOpen && (
            <div className="sm:hidden pt-3 pb-1 border-t border-brand-subtle/60 animate-in fade-in slide-in-from-top-1 duration-150">
              <NavbarSearch autoFocus onSelect={() => setIsMobileSearchOpen(false)} />
            </div>
          )}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl flex flex-col z-50 border-r border-brand-subtle">
            {/* Mobile Header */}
            <div className="p-4 border-b border-brand-subtle flex items-center justify-between bg-brand-cream/50">
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-serif text-xl font-bold text-brand-forest"
              >
                OKHARI<span className="text-brand-gold">INDIA</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-ink-secondary hover:text-brand-forest"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Navigation Links */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <Link
                  to="/cart"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between text-sm font-bold text-brand-forest py-2 px-3 rounded-lg bg-brand-cream border border-brand-subtle mb-2"
                >
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-brand-gold" />
                    <span>View Shopping Cart (कार्ट)</span>
                  </span>
                  {totalItems > 0 && (
                    <span className="bg-brand-gold text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                      {totalItems} items
                    </span>
                  )}
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-sm font-bold text-brand-forest py-1.5"
                >
                  Our Products (सब उत्पाद) ➔
                </Link>
              </div>

              {/* Dedicated Categories Section */}
              <div className="pt-2 border-t border-brand-subtle">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gold">
                    Categories (श्रेणियां)
                  </span>
                  <Link
                    to="/categories"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-[10px] text-ink-secondary hover:text-brand-gold underline cursor-pointer"
                  >
                    View All ➔
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/category/${c.slug}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-2.5 py-2 rounded-lg bg-brand-cream-alt/60 hover:bg-brand-cream text-xs font-semibold text-brand-forest hover:text-brand-gold transition-colors truncate block"
                    >
                      {c.name.split(' ')[0]}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-brand-subtle">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gold block mb-2">
                  The Brand
                </span>
                <div className="space-y-2 text-sm font-medium text-brand-forest">
                  <Link to="/our-story" onClick={() => setIsMobileMenuOpen(false)} className="block">
                    Our Story
                  </Link>
                  <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="block">
                    Contact Us
                  </Link>
                </div>
              </div>

              {isAdmin && (
                <div className="pt-3 border-t border-brand-subtle">
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-xs font-bold text-brand-gold py-1 uppercase tracking-wider"
                  >
                    ⚙️ Admin Portal
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Footer */}
            <div className="p-4 border-t border-brand-subtle bg-brand-cream/30 space-y-2">
              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-ink-secondary truncate">
                    Signed in as <strong>{user.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs text-red-600 font-semibold"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center py-2 text-xs font-semibold border border-brand-forest text-brand-forest rounded-lg"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-center py-2 text-xs font-semibold bg-brand-forest text-brand-cream rounded-lg"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search suggestions appear directly below the navbar placeholder input */}
    </>
  );
};

export default Navbar;

