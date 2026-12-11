import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, Star } from 'lucide-react';
import { VegBadge } from '../common/VegBadge.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { useCart } from '../../context/CartContext.jsx';

export const ProductCard = ({ product }) => {
  const { addItem, items, updateQty } = useCart();

  // Active variant state (default to first active variant)
  const activeVariants = product.variants?.filter((v) => v.isActive) || [];
  const [selectedVariant, setSelectedVariant] = useState(
    activeVariants[0] || { label: '100g', price: 0, mrp: 0, stock: 0, sku: '' }
  );

  // Check if this specific variant is already in cart
  const cartItem = items.find((item) => item.sku === selectedVariant.sku);
  const qtyInCart = cartItem ? cartItem.qty : 0;

  const discountPercent =
    selectedVariant.mrp > selectedVariant.price
      ? Math.round(((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100)
      : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, 1);
  };

  const handleIncrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    updateQty(selectedVariant.sku, qtyInCart + 1);
  };

  const handleDecrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    updateQty(selectedVariant.sku, qtyInCart - 1);
  };

  return (
    <div className="group bg-white rounded-xl border border-brand-subtle overflow-hidden hover:shadow-premium transition-all duration-300 flex flex-col h-full relative">
      {/* Product Image & Badges Container */}
      <Link
        to={`/product/${product.slug}`}
        className="block relative aspect-square bg-[#FAF7F2] p-4 overflow-hidden"
      >
        {/* Top Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
          {product.isFeatured && (
            <span className="bg-brand-forest text-brand-cream text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-sm">
              Featured
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-variant-red text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 z-10">
          <VegBadge className="w-4 h-4 shadow-sm" />
        </div>

        {/* Product Pack Photo */}
        <img
          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-500"
        />

        {/* Rating preview */}
        {product.ratingAvg && (
          <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-[11px] font-medium text-ink-primary flex items-center gap-1 shadow-sm border border-brand-subtle">
            <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
            <span>{product.ratingAvg.toFixed(1)}</span>
            <span className="text-ink-secondary text-[10px]">({product.ratingCount || 10})</span>
          </div>
        )}
      </Link>

      {/* Body Information */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          {/* Category */}
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
            {product.category?.name || 'Spices'}
          </div>

          {/* Product Name */}
          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif text-base sm:text-lg font-bold text-brand-forest hover:text-brand-gold transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Hindi Name subtitle */}
          {product.hindiName && (
            <p className="font-hindi text-xs text-brand-gold font-medium mt-0.5 line-clamp-1">
              {product.hindiName}
            </p>
          )}

          {/* Weight Variant Selector Pills */}
          {activeVariants.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {activeVariants.map((variant) => {
                const isSelected = selectedVariant.sku === variant.sku;
                return (
                  <button
                    key={variant.sku}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`text-[11px] px-2 py-0.5 rounded-md font-medium border transition-all ${
                      isSelected
                        ? 'bg-brand-forest text-brand-cream border-brand-forest shadow-xs'
                        : 'bg-white text-ink-secondary border-brand-subtle hover:border-brand-forest hover:text-brand-forest'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 pt-3 border-t border-brand-subtle/60 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-sans font-bold text-lg text-brand-forest">
                {formatCurrency(selectedVariant.price)}
              </span>
              {selectedVariant.mrp > selectedVariant.price && (
                <span className="text-xs text-ink-secondary line-through font-normal">
                  {formatCurrency(selectedVariant.mrp)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-ink-secondary">Incl. of all taxes</span>
          </div>

          {/* Add to Cart or Stepper */}
          {selectedVariant.stock <= 0 ? (
            <span className="text-xs text-red-600 font-medium px-2 py-1 bg-red-50 rounded">
              Out of stock
            </span>
          ) : qtyInCart > 0 ? (
            <div className="flex items-center border border-brand-forest rounded-lg bg-brand-forest/5 overflow-hidden">
              <button
                type="button"
                onClick={handleDecrement}
                className="px-2 py-1.5 text-brand-forest hover:bg-brand-forest hover:text-brand-cream transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-bold text-brand-forest min-w-[20px] text-center">
                {qtyInCart}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                className="px-2 py-1.5 text-brand-forest hover:bg-brand-forest hover:text-brand-cream transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex items-center gap-1.5 bg-brand-forest text-brand-cream hover:bg-brand-forest-dark text-xs font-semibold px-3.5 py-2 rounded-lg transition-all active:scale-95 shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

