import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { fetchCategories } from '../../api/products.js';

import Skeleton from '../../components/common/Skeleton.jsx';

export const Categories = () => {
  const { data: catData, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const categories = catData?.data || [];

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
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-6">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-64 sm:h-72 rounded-2xl" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-brand-subtle">
              <p className="text-sm text-ink-secondary">No categories are available right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-6">
              {categories.map((cat) => {
                const bgImg = cat.image?.url || '/images/story-betul-spices.jpg';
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
          )}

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
