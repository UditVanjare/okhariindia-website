import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { fetchCategories } from '../../api/products.js';

const FALLBACK_CATEGORIES = [
  {
    name: 'Spices (मसाले)',
    slug: 'spices',
    description: '100% natural stone-ground spices retaining volatile aromatic oils.',
    image: { url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80' },
  },
  {
    name: 'Makhana (मखाना)',
    slug: 'makhana',
    description: 'Artisanal slow-roasted fox nuts tossed in pure Himalayan pink salt and spices.',
    image: { url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80' },
  },
  {
    name: 'Tea & Chai (चाय)',
    slug: 'tea',
    description: 'Single-estate orthodox whole leaves and aromatic Ayurvedic kadak masala blends.',
    image: { url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80' },
  },
  {
    name: 'Wellness (आरोग्य)',
    slug: 'wellness',
    description: 'Therapeutic organic moringa, triphala, and immunity-boosting botanicals.',
    image: { url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80' },
  },
  {
    name: 'Premium (इलायची व केसर)',
    slug: 'premium',
    description: 'Hand-picked GI-origin 8mm bold green cardamom and Kashmiri Mongra saffron.',
    image: { url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=600&q=80' },
  },
  {
    name: 'Natural Water (जल)',
    slug: 'water',
    description: 'Pristine Himalayan mineral spring water naturally alkaline and mineral-rich.',
    image: { url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80' },
  },
];

export const Categories = () => {
  const { data: catData, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const categories = (catData?.data && catData.data.length > 0) ? catData.data : FALLBACK_CATEGORIES;

  return (
    <>
      <Helmet>
        <title>All Categories — OKHARIINDIA</title>
        <meta
          name="description"
          content="Browse all categories of pure stone-ground spices, roasted makhana, single-estate teas, and Ayurvedic wellness products."
        />
      </Helmet>

      {/* Breadcrumb Header */}
      <div className="bg-brand-cream-alt/60 border-b border-brand-subtle py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-ink-secondary" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-forest transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-brand-forest">Categories</span>
          </nav>
        </div>
      </div>

      {/* Main Categories Page */}
      <section className="py-8 sm:py-12 md:py-14 bg-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold bg-brand-gold-light/20 px-3 py-1 rounded-full mb-3 border border-brand-gold/30">
              <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
              <span>Complete Harvest Catalogue</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-brand-forest tracking-tight">
              Shop By Category
            </h1>
            <p className="font-hindi text-brand-gold text-lg font-medium mt-1">
              श्रेणी अनुसार संपूर्ण पारंपरिक संग्रह
            </p>
            <p className="text-ink-secondary text-sm sm:text-base mt-2 leading-relaxed font-normal">
              Explore our unadulterated native harvest — from cold stone-ground spices to slow-roasted snacks and single-estate wellness teas.
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-6">
            {categories.map((cat) => {
              const bgImg = cat.image?.url || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80';
              return (
                <Link
                  key={cat.slug || cat._id}
                  to={`/category/${cat.slug}`}
                  className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-brand-subtle hover:border-brand-gold shadow-xs hover:shadow-premium transition-all duration-300 block select-none bg-brand-forest-dark"
                >
                  {/* Category Image occupying 100% of the card area */}
                  <img
                    src={bgImg}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />

                  {/* Dark gradient overlay ensuring high contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 group-hover:from-black/95 transition-all duration-300" />

                  {/* White text inside card */}
                  <div className="absolute inset-0 flex flex-col justify-end p-5 text-left z-10">
                    <span className="text-[11px] font-semibold text-brand-gold-light uppercase tracking-wider block mb-1">
                      OKHARIINDIA Harvest
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-white drop-shadow-md group-hover:text-brand-gold-light transition-colors leading-tight">
                      {cat.name}
                    </h2>
                    {cat.description && (
                      <p className="text-xs text-white/80 line-clamp-2 mt-1 drop-shadow">
                        {cat.description}
                      </p>
                    )}
                    <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-brand-gold-light group-hover:text-white transition-colors">
                      <span>Explore Collection</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Quick Browse All Banner at Bottom */}
          <div className="mt-12 text-center pt-8 border-t border-brand-subtle">
            <p className="text-sm text-ink-secondary mb-3">
              Looking for a specific spice or tea blend?
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold transition-colors shadow-xs"
            >
              <span>View All Store Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>
    </>
  );
};

export default Categories;
