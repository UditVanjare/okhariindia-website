import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  Leaf,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';

import { fetchProductBySlug } from '../../api/products.js';
import { fetchPublicSettings } from '../../api/settings.js';
import { useCart } from '../../context/CartContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { DEFAULT_WHATSAPP_NUMBER, buildWhatsAppOrderUrl } from '../../utils/social.js';
import VegBadge from '../../components/common/VegBadge.jsx';
import ProductCard from '../../components/storefront/ProductCard.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';

export const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, openCart } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug),
  });

  const { data: settingsData } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
  });
  const whatsappNumber = settingsData?.data?.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="aspect-square rounded-2xl w-full" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.data?.product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl font-bold text-brand-forest">Product Not Found</h2>
        <p className="text-sm text-ink-secondary mt-2">
          The spice or harvest you are looking for is currently unavailable.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-brand-forest text-brand-cream text-xs font-semibold px-6 py-3 rounded-lg"
        >
          Return to Catalogue
        </Link>
      </div>
    );
  }

  const { product, relatedProducts = [] } = data.data;
  const variants = product.variants?.filter((v) => v.isActive) || [];
  const selectedVariant = variants[selectedVariantIndex] || variants[0] || {};

  const discountPercent =
    selectedVariant.mrp > selectedVariant.price
      ? Math.round(((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100)
      : 0;

  const handleAddToCart = () => {
    if (selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    if (selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity);
    navigate('/checkout');
  };

  const whatsappDirectOrderUrl = buildWhatsAppOrderUrl(
    whatsappNumber,
    `Namaste OKHARIINDIA! I want to place a direct order:\n• Product: ${product.name}\n• Pack Size: ${selectedVariant.label || 'Standard'}\n• Quantity: ${quantity}\n• Total Price: ${formatCurrency((selectedVariant.price || 0) * quantity)}\n\nPlease confirm availability and share payment/delivery details.`
  );

  return (
    <>
      <Helmet>
        <title>{`${product.name} | OKHARIINDIA Pure Foods`}</title>
        <meta name="description" content={product.shortDescription} />
      </Helmet>

      {/* Breadcrumb Navigation */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-1.5 text-xs text-ink-secondary">
            <Link to="/" className="hover:text-brand-forest">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/shop" className="hover:text-brand-forest">
              Catalogue
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              to={`/category/${product.category?.slug}`}
              className="hover:text-brand-forest"
            >
              {product.category?.name || 'Spices'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-brand-forest font-semibold truncate max-w-[200px]">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Product Hero Details Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Product Images Gallery */}
          <div className="lg:col-span-6 space-y-4">
            {/* Main Stage Image */}
            <div className="relative aspect-square bg-[#FAF7F2] rounded-2xl border border-brand-subtle p-6 overflow-hidden flex items-center justify-center group shadow-xs">
              <img
                src={
                  product.images?.[activeImageIndex]?.url ||
                  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'
                }
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isFeatured && (
                  <span className="bg-brand-forest text-brand-cream text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full shadow-xs">
                    Bestseller
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="bg-variant-red text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              <div className="absolute top-4 right-4">
                <VegBadge className="w-5 h-5 shadow-sm" />
              </div>
            </div>

            {/* Thumbnail Navigation Strip */}
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl bg-white border-2 p-1.5 flex-shrink-0 transition-all ${
                      activeImageIndex === idx
                        ? 'border-brand-forest shadow-xs'
                        : 'border-brand-subtle opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt || `Product pack view ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase & Options Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              {/* Category & Veg indicator */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-ink-secondary">
                  {product.category?.name || 'Spices'}
                </span>
                <span className="text-ink-secondary">•</span>
                <div className="flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                  <VegBadge className="w-3.5 h-3.5" />
                  <span>100% Pure Vegetarian</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-forest leading-tight">
                {product.name}
              </h1>

              {/* Hindi Title */}
              {product.hindiName && (
                <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-2 leading-relaxed">
                  {product.hindiName}
                </p>
              )}

              {/* Rating */}
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-brand-gold text-xs">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.ratingAvg || 5)
                          ? 'fill-brand-gold text-brand-gold'
                          : 'text-brand-subtle'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-brand-forest">
                  {(product.ratingAvg || 4.9).toFixed(1)}
                </span>
                <span className="text-xs text-ink-secondary">
                  ({product.ratingCount || 42} verified customer reviews)
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-xl bg-brand-cream/60 border border-brand-subtle flex items-baseline gap-3">
              <span className="font-sans text-3xl font-bold text-brand-forest">
                {formatCurrency(selectedVariant.price)}
              </span>
              {selectedVariant.mrp > selectedVariant.price && (
                <span className="text-base text-ink-secondary line-through font-normal">
                  {formatCurrency(selectedVariant.mrp)}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  Save {discountPercent}%
                </span>
              )}
              <span className="text-xs text-ink-secondary block ml-auto">
                Inclusive of all taxes
              </span>
            </div>

            {/* Short Description */}
            <p className="text-sm text-ink-secondary leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Weight Variant Selector */}
            {variants.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-ink-primary uppercase tracking-wider">
                    Select Pack Size / Weight:
                  </span>
                  <span className="text-brand-gold font-medium">
                    {selectedVariant.stock > 0 ? (
                      selectedVariant.stock <= 10 ? (
                        <span className="text-amber-600 font-semibold">
                          Only {selectedVariant.stock} units left!
                        </span>
                      ) : (
                        'In Stock'
                      )
                    ) : (
                      <span className="text-red-600 font-semibold">Out of Stock</span>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {variants.map((variant, idx) => {
                    const isSelected = selectedVariantIndex === idx;
                    return (
                      <button
                        key={variant.sku}
                        type="button"
                        onClick={() => setSelectedVariantIndex(idx)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest'
                            : 'border-brand-subtle bg-white hover:border-brand-forest'
                        }`}
                      >
                        <span className="block text-xs font-bold text-brand-forest">
                          {variant.label}
                        </span>
                        <span className="block text-xs text-ink-primary font-semibold mt-0.5">
                          {formatCurrency(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper & CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                {/* Stepper */}
                <div className="flex items-center border border-brand-subtle rounded-lg bg-white h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full text-brand-forest hover:bg-brand-cream-alt transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-brand-forest min-w-[32px] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3.5 h-full text-brand-forest hover:bg-brand-cream-alt transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={selectedVariant.stock <= 0}
                  className="flex-1 h-12 border-2 border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-brand-cream font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Spice Box</span>
                </button>
              </div>

              {/* Buy Now Primary CTA */}
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={selectedVariant.stock <= 0}
                className="w-full h-12 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4 text-brand-gold fill-brand-gold" />
                <span>Buy Now (Instant Checkout)</span>
              </button>

              {/* Direct Order through WhatsApp */}
              {selectedVariant.stock > 0 && (
                <a
                  href={whatsappDirectOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.99]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Direct Order on WhatsApp</span>
                </a>
              )}
            </div>

            {/* Trust Assurances */}
            <div className="border-t border-brand-subtle pt-5 space-y-2.5 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-forest" />
                <span>
                  <strong>Free Express Delivery</strong> on orders above ₹999 across India.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-forest" />
                <span>
                  <strong>100% Purity Guarantee:</strong> Zero adulterants, no added food coloring.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-brand-forest" />
                <span>
                  <strong>Freshness Guaranteed:</strong> Ground and packed in hygienic small batches.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed In-Depth Information */}
        <div className="mt-16 pt-10 border-t border-brand-subtle">
          {/* Tab Navigation */}
          <div className="flex border-b border-brand-subtle space-x-6 overflow-x-auto">
            {[
              { id: 'description', label: 'Description & Story' },
              { id: 'ingredients', label: 'Ingredients & Purity' },
              { id: 'nutrition', label: 'Nutrition Facts' },
              { id: 'storage', label: 'Storage & Care' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-sm font-bold border-b-2 transition-all flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'border-brand-forest text-brand-forest'
                    : 'border-transparent text-ink-secondary hover:text-brand-forest'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div className="py-6 text-sm text-ink-secondary leading-relaxed max-w-4xl">
            {activeTab === 'description' && (
              <div className="space-y-4">
                <p>{product.description}</p>
                {product.features?.length > 0 && (
                  <div className="pt-4">
                    <h4 className="font-serif text-base font-bold text-brand-forest mb-2">
                      Key Highlights:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {product.features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-ink-primary">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="space-y-4">
                <h4 className="font-serif text-base font-bold text-brand-forest">
                  100% Honest Ingredients
                </h4>
                <p className="bg-brand-cream p-4 rounded-xl border border-brand-subtle font-medium text-ink-primary">
                  {product.ingredients || '100% Pure & Natural agricultural produce.'}
                </p>
                <p className="text-xs text-ink-secondary">
                  Free from MSG, preservatives, artificial flavors, and artificial colorants (Sudan dyes / Metanil yellow).
                </p>
              </div>
            )}

            {activeTab === 'nutrition' && (
              <div className="space-y-4">
                <h4 className="font-serif text-base font-bold text-brand-forest">
                  Nutritional Values (Approximate)
                </h4>
                {product.nutrition?.length > 0 ? (
                  <div className="border border-brand-subtle rounded-xl overflow-hidden max-w-md bg-white">
                    <table className="w-full text-xs">
                      <tbody>
                        {product.nutrition.map((nut, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-brand-subtle/60 last:border-0 hover:bg-brand-cream/30"
                          >
                            <td className="py-2.5 px-4 font-semibold text-brand-forest">
                              {nut.label}
                            </td>
                            <td className="py-2.5 px-4 text-right text-ink-primary">
                              {nut.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs">Standard pure agricultural nutritional values apply.</p>
                )}
              </div>
            )}

            {activeTab === 'storage' && (
              <div className="space-y-4">
                <h4 className="font-serif text-base font-bold text-brand-forest">
                  Storage Recommendations
                </h4>
                <p>{product.storage}</p>
              </div>
            )}
          </div>
        </div>

        {/* Cross-Sell: You May Also Like */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-brand-subtle">
            <h3 className="font-serif text-2xl font-bold text-brand-forest mb-6">
              You May Also Like
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProductDetail;

