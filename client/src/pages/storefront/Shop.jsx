import React, { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { SlidersHorizontal, ChevronRight, PackageSearch } from 'lucide-react';

import { fetchProducts, fetchCategories } from '../../api/products.js';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import FilterSidebar from '../../components/storefront/FilterSidebar.jsx';
import { ProductCardSkeleton } from '../../components/common/Skeleton.jsx';

export const Shop = () => {
  const { slug } = useParams(); // if accessed via /category/:slug
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters state initialized from query params
  const activeCategory = slug || searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const [selectedWeight, setSelectedWeight] = useState(searchParams.get('weight') || '');
  const [vegOnly, setVegOnly] = useState(searchParams.get('veg') === 'true');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [priceRange, setPriceRange] = useState(Number(searchParams.get('maxPrice')) || 1500);
  const [sortOption, setSortOption] = useState(searchParams.get('sort') || 'featured');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Fetch categories
  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const categories = catData?.data || [];
  const currentCatDoc = categories.find((c) => c.slug === activeCategory);

  // Fetch products query
  const { data: productsData, isLoading } = useQuery({
    queryKey: [
      'products',
      {
        category: activeCategory,
        q: searchQuery,
        weight: selectedWeight,
        veg: vegOnly,
        inStock: inStockOnly,
        maxPrice: priceRange * 100, // paise
        sort: sortOption,
        page,
      },
    ],
    queryFn: () =>
      fetchProducts({
        category: activeCategory !== 'all' ? activeCategory : undefined,
        q: searchQuery || undefined,
        weight: selectedWeight || undefined,
        veg: vegOnly ? 'true' : undefined,
        inStock: inStockOnly ? 'true' : undefined,
        maxPrice: priceRange * 100,
        sort: sortOption,
        page,
        limit: 12,
      }),
  });

  const products = productsData?.data || [];
  const meta = productsData?.meta || { total: 0, totalPages: 1 };

  const handleCategorySelect = (newCat) => {
    if (newCat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', newCat);
    }
    setSearchParams(searchParams);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedWeight('');
    setVegOnly(false);
    setInStockOnly(false);
    setPriceRange(1500);
    setSortOption('featured');
    setSearchParams({});
    setPage(1);
  };

  return (
    <>
      <Helmet>
        <title>
          {currentCatDoc
            ? `${currentCatDoc.name} — Pure & Natural | OKHARIINDIA`
            : 'Pure Traditional Harvest — Shop All Products | OKHARIINDIA'}
        </title>
        <meta
          name="description"
          content={
            currentCatDoc?.description ||
            'Explore 100% natural, unadulterated spices, slow-roasted makhana, single-estate teas, and Ayurvedic wellness.'
          }
        />
      </Helmet>

      {/* Breadcrumb & Header Banner */}
      <div className="bg-[#F8F5EE] border-b border-brand-subtle py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-1.5 text-xs text-ink-secondary mb-3">
            <Link to="/" className="hover:text-brand-forest">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/shop" className="hover:text-brand-forest">
              Catalogue
            </Link>
            {currentCatDoc && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-brand-forest font-semibold">{currentCatDoc.name}</span>
              </>
            )}
            {searchQuery && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-brand-forest font-semibold">Search: &ldquo;{searchQuery}&rdquo;</span>
              </>
            )}
          </nav>

          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-brand-forest">
            {currentCatDoc ? currentCatDoc.name : searchQuery ? `Search Results for "${searchQuery}"` : 'All Products (सम्पूर्ण संग्रह)'}
          </h1>

          <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 max-w-2xl leading-relaxed">
            {currentCatDoc
              ? currentCatDoc.description
              : 'Direct from nature to your home. 100% pure stone-ground spices, roasted makhana, single-estate teas, and certified wellness.'}
          </p>
        </div>
      </div>

      {/* Main Listing Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Filter Sidebar */}
          <FilterSidebar
            categories={categories}
            selectedCategory={activeCategory}
            onSelectCategory={handleCategorySelect}
            selectedWeight={selectedWeight}
            onSelectWeight={(w) => {
              setSelectedWeight(w);
              setPage(1);
            }}
            vegOnly={vegOnly}
            onToggleVeg={(v) => {
              setVegOnly(v);
              setPage(1);
            }}
            inStockOnly={inStockOnly}
            onToggleInStock={(s) => {
              setInStockOnly(s);
              setPage(1);
            }}
            priceRange={priceRange}
            onPriceChange={(p) => {
              setPriceRange(p);
              setPage(1);
            }}
            onResetFilters={handleResetFilters}
            isOpen={isMobileFilterOpen}
            onClose={() => setIsMobileFilterOpen(false)}
          />

          {/* Product Grid Area */}
          <div className="flex-1 w-full">
            {/* Top Toolbar */}
            <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-brand-subtle mb-6 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-brand-forest bg-brand-cream-alt px-3 py-2 rounded-lg"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>
                <span className="text-xs text-ink-secondary">
                  Showing <strong className="text-brand-forest">{products.length}</strong> of{' '}
                  <strong className="text-brand-forest">{meta.total}</strong> products
                </span>
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-secondary hidden sm:inline">Sort By:</span>
                <select
                  value={sortOption}
                  onChange={(e) => {
                    setSortOption(e.target.value);
                    setPage(1);
                  }}
                  className="text-xs font-medium bg-brand-cream/40 border border-brand-subtle rounded-lg px-2.5 py-1.5 text-brand-forest focus:ring-1 focus:ring-brand-gold focus:outline-none"
                >
                  <option value="featured">Featured First</option>
                  <option value="popular">Customer Favorites</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="newest">Newest Harvest</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-brand-subtle p-12 text-center flex flex-col items-center justify-center my-8">
                <div className="w-16 h-16 rounded-full bg-brand-cream-alt flex items-center justify-center text-brand-forest mb-4">
                  <PackageSearch className="w-8 h-8 opacity-60" />
                </div>
                <h3 className="font-serif text-xl font-bold text-brand-forest">
                  No products found
                </h3>
                <p className="text-xs text-ink-secondary mt-1.5 max-w-sm">
                  We couldn&apos;t find any harvest matching your current filter combinations. Try adjusting the price range or pack weight.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 bg-brand-forest text-brand-cream hover:bg-brand-forest-dark text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}

            {/* Numbered Pagination */}
            {meta.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center space-x-2">
                {[...Array(meta.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setPage(pageNum);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                        page === pageNum
                          ? 'bg-brand-forest text-brand-cream shadow-xs'
                          : 'bg-white border border-brand-subtle text-ink-primary hover:border-brand-forest'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Shop;

