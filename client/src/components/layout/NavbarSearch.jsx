import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { fetchProducts } from '../../api/products.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export const NavbarSearch = ({ autoFocus = false, onSelect }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const quickKeywords = [
    'Lakadong Haldi',
    'Kashmiri Mirch',
    'Roasted Makhana',
    'Kadak Chai',
    'Green Cardamom',
    'Moringa',
  ];

  // Auto focus if requested (e.g. mobile search toggle)
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
      setIsOpen(true);
    }
  }, [autoFocus]);

  // Global shortcut: Cmd+K / Ctrl+K focuses the input
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetchProducts({ q: query.trim(), limit: 6 });
        if (res?.success) {
          setResults(res.data || []);
        }
      } catch (err) {
        console.error('Navbar search error:', err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      setIsOpen(false);
      inputRef.current?.blur();
      if (onSelect) onSelect();
      navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelectKeyword = (tag) => {
    setQuery(tag);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleClose = () => {
    setIsOpen(false);
    if (onSelect) onSelect();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xs xl:max-w-sm shrink-0">
      {/* Search Input on Navbar */}
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search spices, makhana, teas..."
          className="w-full pl-9 pr-9 py-2 text-xs text-ink-primary bg-white border border-brand-subtle rounded-full focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold/60 shadow-2xs hover:border-brand-gold/70 transition-all placeholder:text-ink-secondary/70"
          aria-label="Search products"
        />
        <Search className="w-3.5 h-3.5 text-brand-gold absolute left-3 pointer-events-none" />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 p-1 text-ink-secondary hover:text-ink-primary transition-colors"
            aria-label="Clear search query"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden xl:inline-flex items-center text-[10px] text-ink-secondary/60 bg-brand-cream px-1.5 py-0.5 rounded border border-brand-subtle absolute right-2.5 pointer-events-none font-mono">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Suggestion Dropdown directly below the placeholder input */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 sm:w-96 md:w-[420px] bg-white rounded-2xl shadow-premium border border-brand-subtle z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150 font-sans">
          {/* Quick Trending Searches when query is empty */}
          {!query && (
            <div className="p-4 sm:p-5 bg-brand-cream/15">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gold block mb-2.5">
                Popular Searches
              </span>
              <div className="flex flex-wrap gap-2">
                {quickKeywords.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectKeyword(tag)}
                    className="text-xs bg-white border border-brand-subtle hover:border-brand-gold hover:text-brand-forest text-ink-primary px-3 py-1 rounded-full transition-colors shadow-2xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading indicator */}
          {loading && (
            <div className="py-8 flex flex-col items-center justify-center text-ink-secondary">
              <Loader2 className="w-5 h-5 animate-spin text-brand-gold mb-1.5" />
              <span className="text-xs">Searching pure harvest...</span>
            </div>
          )}

          {/* No results notice */}
          {!loading && query && results.length === 0 && (
            <div className="py-8 text-center text-ink-secondary px-4">
              <p className="text-xs sm:text-sm font-medium text-brand-forest">
                No products found matching &ldquo;{query}&rdquo;
              </p>
              <p className="text-[11px] mt-1 text-ink-secondary/80">
                Try searching for Haldi, Kashmiri Mirch, Makhana, Chai, or Cardamom.
              </p>
            </div>
          )}

          {/* Live Product Results List */}
          {!loading && results.length > 0 && (
            <div className="divide-y divide-brand-subtle/60 max-h-80 overflow-y-auto">
              <div className="px-4 py-2 bg-brand-cream/20 text-[10px] font-bold uppercase tracking-wider text-ink-secondary">
                Suggested Products ({results.length})
              </div>
              {results.map((product) => {
                const lowestVariant = product.variants?.[0] || {};
                return (
                  <Link
                    key={product._id}
                    to={`/product/${product.slug}`}
                    onClick={handleClose}
                    className="p-3.5 flex items-center justify-between hover:bg-brand-cream/40 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          product.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=100&q=80'
                        }
                        alt={product.name}
                        className="w-10 h-10 object-contain rounded-md bg-brand-cream p-1 border border-brand-subtle flex-shrink-0"
                      />
                      <div>
                        <h4 className="font-serif text-xs sm:text-sm font-bold text-brand-forest group-hover:text-brand-gold transition-colors line-clamp-1">
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-semibold text-brand-forest">
                            {formatCurrency(lowestVariant.price)}
                          </span>
                          <span className="text-[10px] text-ink-secondary">
                            ({lowestVariant.label})
                          </span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-secondary group-hover:text-brand-forest group-hover:translate-x-1 transition-all" />
                  </Link>
                );
              })}
            </div>
          )}

          {/* Footer link to view all results in Shop */}
          {results.length > 0 && (
            <div className="p-2.5 bg-brand-cream/60 border-t border-brand-subtle text-center">
              <Link
                to={`/shop?q=${encodeURIComponent(query)}`}
                onClick={handleClose}
                className="text-xs font-semibold text-brand-forest hover:text-brand-gold transition-colors inline-flex items-center gap-1"
              >
                <span>View all search results for &ldquo;{query}&rdquo;</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NavbarSearch;
