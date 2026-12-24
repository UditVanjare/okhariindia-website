import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Instagram,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';

import { fetchProducts, fetchCategories } from '../../api/products.js';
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

const WHY_OKHARI_PILLARS = [
  {
    num: '01',
    title: 'Ancestral Stone Grinding',
    desc: 'Unlike high-speed industrial mills that burn off fragile natural volatile oils, we slow-grind at low temperatures to lock in authentic aroma and medicinal goodness.',
  },
  {
    num: '02',
    title: 'Single-Origin Purity',
    desc: 'Directly sourced from indigenous agro-climatic zones: Lakadong turmeric from Meghalaya, coriander from Rajasthan, cardamom from Kerala, and makhana from Bihar.',
  },
  {
    num: '03',
    title: 'Zero Chemical Adulteration',
    desc: 'No artificial food coloring, no starch fillers, no MSG, and zero chemical preservatives. What you taste is 100% pure nature.',
  },
  {
    num: '04',
    title: 'Fair Native Partnerships',
    desc: 'We empower family-run smallholder farming collectives across India with ethical, fair pricing that protects their traditional soil stewardship.',
  },
];

export const Home = () => {
  const [activePillarSlide, setActivePillarSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePillarSlide((prev) => (prev + 1) % WHY_OKHARI_PILLARS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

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

  return (
    <>
      <Helmet>
        <title>OKHARIINDIA — Pure, Natural & Traditional Indian Foods</title>
        <meta
          name="description"
          content="OKHARIINDIA offers 100% natural stone-ground spices, roasted makhana, single-estate teas, and Ayurvedic wellness products. हमारे खेतों से आपके घर तक।"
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
                  src={cat.image?.url || '/images/story-betul-spices.jpg'}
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

          {/* Mobile Auto-Sliding Carousel (no user controls) */}
          <div className="md:hidden overflow-hidden select-none pointer-events-none">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${activePillarSlide * 100}%)` }}
            >
              {WHY_OKHARI_PILLARS.map((item) => (
                <div key={item.num} className="w-full shrink-0 px-0.5">
                  <div className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5">
                    <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                      <span className="font-serif text-lg font-bold">{item.num}</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-brand-forest">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-1.5 mt-3" aria-hidden="true">
              {WHY_OKHARI_PILLARS.map((item, idx) => (
                <span
                  key={item.num}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activePillarSlide ? 'w-5 bg-brand-forest' : 'w-1.5 bg-brand-forest/25'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Desktop / Tablet Grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_OKHARI_PILLARS.map((item) => (
              <div
                key={item.num}
                className="bg-white p-5 rounded-xl border border-brand-subtle shadow-xs text-center space-y-2.5"
              >
                <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest mx-auto">
                  <span className="font-serif text-lg font-bold">{item.num}</span>
                </div>
                <h3 className="font-serif text-base font-bold text-brand-forest">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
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

      {/* Connect & Direct Order via Instagram & WhatsApp */}
      <section className="py-5 sm:py-6 bg-[#FAF6EE] border-t border-brand-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Instagram Connect Card */}
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-brand-subtle flex flex-col justify-between gap-3.5 hover:shadow-premium transition-all">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-pink-600 block">
                      View &amp; Connect
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-brand-forest leading-tight">
                      Follow Us on Instagram
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Watch daily farm harvests, stone-grinding reels, kitchen recipes, and new batch updates.
                </p>
              </div>
              <div>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:brightness-110 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all shadow-xs"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Open Instagram Channel</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* WhatsApp Connect & Direct Order Card */}
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-brand-subtle flex flex-col justify-between gap-3.5 hover:shadow-premium transition-all">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#25D366] text-white flex items-center justify-center shadow-xs shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 block">
                      Direct WhatsApp Ordering
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-brand-forest leading-tight">
                      Order Directly on WhatsApp
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Message our WhatsApp desk directly for instant orders, live tracking, and fresh batch alerts.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={directWhatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Order Now on WhatsApp</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
                {whatsappChannelUrl && (
                  <a
                    href={whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors"
                  >
                    <span>Join Channel</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

