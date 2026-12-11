import React from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';

export const FilterSidebar = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedWeight,
  onSelectWeight,
  vegOnly,
  onToggleVeg,
  inStockOnly,
  onToggleInStock,
  priceRange,
  onPriceChange,
  onResetFilters,
  isOpen = false,
  onClose,
}) => {
  const weights = ['50g', '100g', '200g', '250g', '500g', '1kg'];

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-brand-subtle">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-forest" />
          <h3 className="font-serif text-base font-bold text-brand-forest">Filters</h3>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="text-xs text-brand-gold hover:text-brand-forest font-semibold flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-3">
          Category
        </h4>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`w-full text-left text-xs py-1.5 px-2.5 rounded-md transition-colors flex items-center justify-between ${
              selectedCategory === 'all'
                ? 'bg-brand-forest text-brand-cream font-bold'
                : 'text-ink-primary hover:bg-brand-cream-alt'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`w-full text-left text-xs py-1.5 px-2.5 rounded-md transition-colors flex items-center justify-between ${
                selectedCategory === cat.slug
                  ? 'bg-brand-forest text-brand-cream font-bold'
                  : 'text-ink-primary hover:bg-brand-cream-alt'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Weight Selector */}
      <div className="pt-4 border-t border-brand-subtle">
        <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-3">
          Pack Weight
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {weights.map((w) => {
            const isSelected = selectedWeight === w;
            return (
              <button
                key={w}
                type="button"
                onClick={() => onSelectWeight(isSelected ? '' : w)}
                className={`text-xs px-2.5 py-1 rounded-md border transition-all ${
                  isSelected
                    ? 'bg-brand-forest text-brand-cream border-brand-forest font-bold'
                    : 'bg-white text-ink-secondary border-brand-subtle hover:border-brand-forest'
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Price Range */}
      <div className="pt-4 border-t border-brand-subtle">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Max Price
          </h4>
          <span className="text-xs font-bold text-brand-forest">
            {formatCurrency(priceRange * 100)}
          </span>
        </div>
        <input
          type="range"
          min="50"
          max="1500"
          step="25"
          value={priceRange}
          onChange={(e) => onPriceChange(Number(e.target.value))}
          className="w-full accent-brand-forest cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-ink-secondary mt-1">
          <span>₹50</span>
          <span>₹1,500</span>
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-4 border-t border-brand-subtle space-y-3">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs text-ink-primary font-medium">100% Vegetarian Only</span>
          <input
            type="checkbox"
            checked={vegOnly}
            onChange={(e) => onToggleVeg(e.target.checked)}
            className="rounded border-brand-subtle text-brand-forest focus:ring-brand-gold w-4 h-4 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs text-ink-primary font-medium">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onToggleInStock(e.target.checked)}
            className="rounded border-brand-subtle text-brand-forest focus:ring-brand-gold w-4 h-4 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 bg-white p-5 rounded-xl border border-brand-subtle shadow-xs self-start sticky top-24">
        {filterContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl p-5 flex flex-col z-50 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-brand-subtle mb-4">
              <span className="font-serif text-lg font-bold text-brand-forest">Refine Search</span>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-ink-secondary hover:text-brand-forest"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterContent}
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full bg-brand-forest text-brand-cream py-2.5 rounded-lg text-xs font-semibold"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FilterSidebar;

