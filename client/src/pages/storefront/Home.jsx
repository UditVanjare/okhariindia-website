import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Send,
  CheckCircle,
  Instagram,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';

import { fetchProducts, fetchCategories } from '../../api/products.js';
import { submitEnquiry } from '../../api/enquiries.js';
import { fetchPublicSettings } from '../../api/settings.js';
import {
  DEFAULT_INSTAGRAM_REELS,
  DEFAULT_INSTAGRAM_URL,
  DEFAULT_WHATSAPP_NUMBER,
  buildWhatsAppOrderUrl,
} from '../../utils/social.js';
import TrustStrip from '../../components/common/TrustStrip.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import InstagramReelCard from '../../components/storefront/InstagramReelCard.jsx';
import { ProductCardSkeleton } from '../../components/common/Skeleton.jsx';
import HeroSection from '../../components/storefront/HeroSection.jsx';

export const Home = () => {
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    mobile: '',
    type: 'contact',
    message: '',
  });
  const [enquiryStatus, setEnquiryStatus] = useState({ loading: false, success: false, error: '' });

  // Fetch featured products
  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products', { featured: true }],
    queryFn: () => fetchProducts({ featured: 'true', limit: 8 }),
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  // Fetch public site settings (social links, WhatsApp, 3 Instagram videos, home product fields)
  const { data: settingsData, isLoading: loadingSettings } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  const categories = categoriesData?.data || [];
  const products = productsData?.data || [];
  const siteSettings = settingsData?.data || {};

  const instagramUrl = siteSettings.social?.instagram || DEFAULT_INSTAGRAM_URL;
  const whatsappNumber = siteSettings.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER;
  const whatsappChannelUrl = siteSettings.social?.whatsappChannel || '';
  const directWhatsappOrderUrl = buildWhatsAppOrderUrl(
    whatsappNumber,
    'Namaste OKHARIINDIA! I would like to place a direct order / enquire about your pure spices and foods.'
  );

  const rawReels = Array.isArray(siteSettings.instagramReels) && siteSettings.instagramReels.length > 0
    ? siteSettings.instagramReels
    : DEFAULT_INSTAGRAM_REELS;
  const instagramReels = [0, 1, 2].map((idx) => ({
    ...DEFAULT_INSTAGRAM_REELS[idx],
    ...(rawReels[idx] || {}),
  }));

  React.useEffect(() => {
    if (window.location.hash === '#categories') {
      const el = document.getElementById('categories');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, []);

  const scrollToCategories = (e) => {
    if (e) e.preventDefault();
    const el = document.getElementById('categories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#categories');
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryStatus({ loading: true, success: false, error: '' });
    try {
      await submitEnquiry(enquiryForm);
      setEnquiryStatus({ loading: false, success: true, error: '' });
      setEnquiryForm({ name: '', mobile: '', type: 'contact', message: '' });
      setTimeout(() => setEnquiryStatus({ loading: false, success: false, error: '' }), 6000);
    } catch (err) {
      setEnquiryStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      <Helmet>
        <title>OKHARIINDIA — Pure, Natural & Traditional Indian Foods</title>
        <meta
          name="description"
          content="OKHARIINDIA offers 100% natural stone-ground spices, roasted makhana, single-estate teas, and Ayurvedic wellness products. स्वाद भी, सेहत भी, संस्कार भी।"
        />
      </Helmet>

      {/* 1. Modern Luxury Editorial Hero Section */}
      <HeroSection scrollToCategories={scrollToCategories} />

      {/* 2. Trust Strip */}
      <TrustStrip />

      {/* 3. Shop by Category */}
      <section id="categories" className="py-8 sm:py-10 md:py-12 bg-brand-cream scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Categories"
            title="Explore Our Pure Harvest"
            hindiTitle="शुद्ध और प्राकृतिक संग्रह"
            subtitle="Carefully nurtured, hand-selected ingredients delivered straight from native Indian farms."
            linkTo="/shop"
            linkLabel="View All Products"
          />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="group relative h-[165px] sm:h-[185px] rounded-xl overflow-hidden border border-brand-subtle hover:border-brand-gold shadow-xs hover:shadow-premium transition-all duration-300 block select-none bg-brand-forest-dark"
              >
                {/* 1. Category Image occupying 100% of the card area */}
                <img
                  src={cat.image?.url || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80'}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  loading="lazy"
                />

                {/* 2. Gradient overlay ensuring white text is clearly visible */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 group-hover:from-black/90 transition-all duration-300" />

                {/* 3. Text content in white font inside the card */}
                <div className="absolute inset-0 flex flex-col justify-end p-3 sm:p-3.5 text-center z-10">
                  <h3 className="font-serif text-sm sm:text-base font-bold text-white drop-shadow-md group-hover:text-brand-gold-light transition-colors leading-tight">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] font-medium text-white/85 group-hover:text-white mt-1 drop-shadow transition-colors">
                    Shop Range ➔
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Signature & Custom Home Product Sections */}
      {!loadingSettings &&
      Array.isArray(siteSettings.homeProductSections) &&
      (siteSettings.homeProductSections.length > 0 || siteSettings.homeSectionsInitialized) ? (
        siteSettings.homeProductSections
          .filter((sec) => sec.isActive !== false)
          .map((sec, idx) => {
            const sectionProducts = (sec.productIds || []).filter(
              (p) => p && typeof p === 'object' && p._id
            );
            return (
              <section
                key={sec._id || idx}
                className={`py-8 sm:py-10 md:py-12 border-y border-brand-subtle ${
                  idx % 2 === 0 ? 'bg-white' : 'bg-brand-cream/40'
                }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <SectionHeading
                    badge={sec.badge}
                    title={sec.title}
                    hindiTitle={sec.hindiTitle}
                  />

                  {sectionProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {sectionProducts.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center rounded-xl border border-dashed border-brand-subtle bg-brand-cream/30 text-xs text-ink-secondary">
                      No products added to this field yet. Add products from Admin &rarr; Home Product Fields.
                    </div>
                  )}
                </div>
              </section>
            );
          })
      ) : (
        <section className="py-8 sm:py-10 md:py-12 bg-white border-y border-brand-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="Bestsellers"
              title="Our Signature Products"
              hindiTitle="हमारे प्रमुख पारंपरिक उत्पाद"
            />

            {loadingProducts || loadingSettings ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. "Why OKHARIINDIA" Heritage Pillars */}
      <section className="py-8 sm:py-10 md:py-12 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Our Philosophy"
            title="Why OKHARIINDIA?"
            hindiTitle="शुद्धता, स्वाद और संस्कृति की विरासत"
            subtitle="In an era of industrial shortcuts, we honor traditional culinary methods rooted in authentic purity."
            centered
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                <span className="font-serif text-lg font-bold">01</span>
              </div>
              <h3 className="font-serif text-base font-bold text-brand-forest">
                Ancestral Stone Grinding
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Unlike high-speed industrial mills that burn off fragile natural volatile oils, we slow-grind at low temperatures to lock in authentic aroma and medicinal goodness.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                <span className="font-serif text-lg font-bold">02</span>
              </div>
              <h3 className="font-serif text-base font-bold text-brand-forest">
                Single-Origin Purity
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Directly sourced from indigenous agro-climatic zones: Lakadong turmeric from Meghalaya, coriander from Rajasthan, cardamom from Kerala, and makhana from Bihar.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                <span className="font-serif text-lg font-bold">03</span>
              </div>
              <h3 className="font-serif text-base font-bold text-brand-forest">
                Zero Chemical Adulteration
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                No artificial food coloring, no starch fillers, no MSG, and zero chemical preservatives. What you taste is 100% pure nature.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                <span className="font-serif text-lg font-bold">04</span>
              </div>
              <h3 className="font-serif text-base font-bold text-brand-forest">
                Fair Native Partnerships
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                We empower family-run smallholder farming collectives across India with ethical, fair pricing that protects their traditional soil stewardship.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Watch 3 Instagram Videos Showcase */}
      <section className="py-10 sm:py-12 md:py-14 bg-white border-y border-brand-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-gold bg-brand-cream px-3 py-1 rounded-full border border-brand-subtle mb-2">
                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                <span>Instagram Channel</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-brand-forest">
                Watch Our Stories &amp; Craft
              </h2>
              <p className="font-hindi text-brand-gold text-sm font-medium mt-0.5">
                हमारे खेतों और पारंपरिक मसाला निर्माण की झलक (Instagram Reels)
              </p>
            </div>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-forest hover:text-pink-600 transition-colors shrink-0"
            >
              <Instagram className="w-4 h-4 text-pink-600" />
              <span>View Full Instagram Channel</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {instagramReels.map((reel, idx) => (
              <InstagramReelCard
                key={idx}
                reel={reel}
                fallbackInstaUrl={instagramUrl}
                fallbackVideoUrl={DEFAULT_INSTAGRAM_REELS[idx]?.videoUrl}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Connect & Direct Order via Instagram & WhatsApp */}
      <section className="py-8 sm:py-10 md:py-12 bg-[#FAF6EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Instagram Connect Card */}
            <div className="bg-white rounded-2xl p-7 sm:p-8 border border-brand-subtle flex flex-col justify-between relative overflow-hidden group hover:shadow-premium transition-all">
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center shadow-xs">
                  <Instagram className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-pink-600">
                    View &amp; Connect
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-brand-forest mt-1">
                    Follow Us on Instagram
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Watch daily behind-the-scenes farm harvests, traditional stone-grinding videos, authentic Indian kitchen recipes, and new harvest announcements on our Instagram channel.
                </p>
                <ul className="text-xs text-brand-forest space-y-1.5 font-medium">
                  <li>✓ Daily Spice &amp; Harvest Reels</li>
                  <li>✓ Traditional Kitchen Recipes &amp; Tips</li>
                  <li>✓ Direct Message Support via Instagram</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 relative z-10">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:brightness-110 text-white text-xs font-semibold px-5 py-3 rounded-lg transition-all shadow-xs"
                >
                  <Instagram className="w-4 h-4" />
                  <span>Open Instagram Channel</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* WhatsApp Connect & Direct Order Card */}
            <div className="bg-white rounded-2xl p-7 sm:p-8 border border-brand-subtle flex flex-col justify-between relative overflow-hidden group hover:shadow-premium transition-all">
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-xs">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                    Direct WhatsApp Ordering
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-brand-forest mt-1">
                    Order Directly on WhatsApp
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Prefer ordering through chat? Message our OKHARIINDIA WhatsApp desk directly to place instant orders, request fresh harvest updates, or get personalized recommendations.
                </p>
                <ul className="text-xs text-brand-forest space-y-1.5 font-medium">
                  <li>✓ Instant Direct Order Placement via Chat</li>
                  <li>✓ Live Order Tracking &amp; Kitchen Support</li>
                  <li>✓ Exclusive Fresh Batch Alerts</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 relative z-10 flex flex-wrap items-center gap-3">
                <a
                  href={directWhatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold px-5 py-3 rounded-lg transition-colors shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order Now on WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                {whatsappChannelUrl && (
                  <a
                    href={whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors"
                  >
                    <span>Join WhatsApp Channel</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* 10. Quick Enquiry / "Let's Connect" Form */}
      <section className="py-8 sm:py-10 md:py-12 bg-brand-cream border-t border-brand-subtle">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-6 sm:p-10 border border-brand-subtle shadow-md">
            <div className="text-center max-w-xl mx-auto mb-8">
              <span className="text-xs uppercase tracking-widest text-brand-gold font-bold">
                Let&apos;s Connect
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest mt-1">
                Have a Question or Bulk Requirement?
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary mt-1.5">
                Whether you need assistance with an order, corporate gifting quotation, or distribution inquiry—our team responds within 24 hours.
              </p>
            </div>

            {enquiryStatus.success ? (
              <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-lg font-bold text-emerald-900">
                  Dhanyavaad! Your message has reached us.
                </h4>
                <p className="text-xs text-emerald-800">
                  Our customer care and heritage foods team will call or email you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                {enquiryStatus.error && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                    {enquiryStatus.error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      placeholder="e.g. Aditi Sharma"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={enquiryForm.mobile}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, mobile: e.target.value })}
                      placeholder="+91 88202 80744"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Enquiry Type
                  </label>
                  <select
                    value={enquiryForm.type}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none bg-white"
                  >
                    <option value="contact">General Inquiry / Customer Support</option>
                    <option value="gifting">Festive & Corporate Gifting Quote</option>
                    <option value="distributor">Distributor Application</option>
                    <option value="wholesale">Wholesale Order</option>
                    <option value="retailer">Retailer / Supermarket Supply</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Message / Requirement *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                    placeholder="Tell us about the products or quantities you need..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <div className="text-center pt-2">
                  <button
                    type="submit"
                    disabled={enquiryStatus.loading}
                    className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-8 py-3 rounded-lg transition-all shadow-md active:scale-98 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{enquiryStatus.loading ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

