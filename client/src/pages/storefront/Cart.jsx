import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Tag, ChevronRight, Truck, Award, Sparkles, MessageCircle } from 'lucide-react';

import { useCart } from '../../context/CartContext.jsx';
import { fetchPublicSettings } from '../../api/settings.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { DEFAULT_WHATSAPP_NUMBER, buildWhatsAppOrderUrl } from '../../utils/social.js';

export const Cart = () => {
  const navigate = useNavigate();
  const {
    items,
    updateQty,
    removeItem,
    clearCart,
    subtotalPaise,
    deliveryChargePaise,
    totalPaise,
    freeDeliveryEnabled,
    isFreeDelivery,
    remainingForFreeDeliveryPaise,
    freeShippingProgressPercent,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  const discountPaise = couponApplied ? Math.round(subtotalPaise * 0.1) : 0; // 10% discount on WELCOME10
  const finalTotalPaise = totalPaise - discountPaise;

  const { data: settingsData } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
  });
  const whatsappNumber = settingsData?.data?.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER;

  const whatsappCartOrderUrl = buildWhatsAppOrderUrl(
    whatsappNumber,
    [
      'Namaste OKHARIINDIA! I would like to place a direct order from my cart:',
      '',
      ...items.map(
        (item, i) =>
          `${i + 1}. ${item.name} (${item.variantLabel}) x ${item.qty} = ${formatCurrency(item.price * item.qty)}`
      ),
      '',
      `Subtotal: ${formatCurrency(subtotalPaise)}`,
      couponApplied ? `Promo (WELCOME10): -${formatCurrency(discountPaise)}` : null,
      `Delivery: ${isFreeDelivery ? 'FREE' : formatCurrency(deliveryChargePaise)}`,
      `Total Amount: ${formatCurrency(finalTotalPaise)}`,
    ]
      .filter(Boolean)
      .join('\n')
  );

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'WELCOME10') {
      setCouponApplied(true);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code. Try WELCOME10 for 10% off.');
    }
  };

  return (
    <>
      <Helmet>
        <title>{`Shopping Cart (${items.reduce((acc, i) => acc + i.qty, 0)}) — OKHARIINDIA`}</title>
        <meta name="description" content="View your cart and proceed to secure checkout for pure stone-ground spices and organic native foods." />
      </Helmet>

      {/* Breadcrumb Header */}
      <div className="bg-brand-cream-alt/60 border-b border-brand-subtle py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-ink-secondary" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-forest transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-brand-forest">Shopping Cart</span>
          </nav>
        </div>
      </div>

      {/* Page Header */}
      <div className="bg-brand-cream py-6 sm:py-8 border-b border-brand-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-brand-forest">
              Your Shopping Cart ({items.reduce((acc, i) => acc + i.qty, 0)} items)
            </h1>
            <p className="font-hindi text-brand-gold text-sm font-medium mt-0.5">
              आपकी चुनी हुई शुद्ध व प्राकृतिक सामग्री
            </p>
          </div>
          {items.length > 0 && (
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-forest hover:text-brand-gold underline"
            >
              ← Add more items from harvest
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-brand-subtle p-10 sm:p-14 text-center max-w-lg mx-auto shadow-xs">
            <div className="w-20 h-20 rounded-full bg-brand-cream-alt flex items-center justify-center text-brand-forest mx-auto mb-4">
              <ShoppingBag className="w-9 h-9 opacity-60" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-brand-forest">
              Your Cart is currently empty
            </h3>
            <p className="font-hindi text-brand-gold text-sm mt-1">
              आपकी टोकरी अभी खाली है
            </p>
            <p className="text-xs text-ink-secondary mt-2 max-w-sm mx-auto leading-relaxed">
              Explore our native stone-ground spices, roasted makhana, and single-estate wellness teas.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-brand-forest text-brand-cream hover:bg-brand-forest-dark text-xs font-bold px-6 py-3.5 rounded-xl transition-all shadow-md"
            >
              <span>Explore Products (उत्पाद देखें)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Items Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Free Delivery Bar (Visible only when admin enables Free Delivery) */}
              {freeDeliveryEnabled ? (
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-subtle shadow-xs">
                  <div className="flex items-center justify-between text-xs mb-2 font-medium">
                    {isFreeDelivery ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        🎉 You have qualified for FREE Doorstep Delivery!
                      </span>
                    ) : (
                      <span>
                        Add <strong>{formatCurrency(remainingForFreeDeliveryPaise)}</strong> more to get{' '}
                        <strong className="text-emerald-700">FREE Delivery across India</strong>
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-brand-forest">
                      {freeShippingProgressPercent}%
                    </span>
                  </div>
                  <div className="w-full bg-brand-subtle/60 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        isFreeDelivery ? 'bg-emerald-600' : 'bg-brand-gold'
                      }`}
                      style={{ width: `${freeShippingProgressPercent}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-brand-subtle shadow-xs flex items-center justify-between text-xs">
                  <span className="text-ink-secondary flex items-center gap-2">
                    <Truck className="w-4 h-4 text-brand-forest" />
                    <span>Flat-rate doorstep delivery applies to all shipments</span>
                  </span>
                  <span className="font-bold text-brand-forest">
                    {formatCurrency(deliveryChargePaise)}
                  </span>
                </div>
              )}

              {/* Items Card List (latest added is on top) */}
              <div className="bg-white rounded-2xl border border-brand-subtle shadow-xs overflow-hidden">
                <div className="divide-y divide-brand-subtle/60">
                  {items.map((item, index) => (
                    <div
                      key={item.sku}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors hover:bg-brand-cream/10"
                    >
                      {/* Product Thumbnail & Details */}
                      <div className="flex items-center gap-4 sm:gap-5 w-full sm:w-auto">
                        <div className="relative shrink-0">
                          <img
                            src={item.image || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80'}
                            alt={item.name}
                            className="w-20 h-20 sm:w-22 sm:h-22 object-contain rounded-xl bg-brand-cream p-1.5 border border-brand-subtle"
                          />
                          {index === 0 && (
                            <span className="absolute -top-2 -left-2 bg-brand-forest text-brand-cream font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                              Latest
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-serif text-base sm:text-lg font-bold text-brand-forest hover:text-brand-gold transition-colors block truncate"
                          >
                            {item.name}
                          </Link>
                          {item.hindiName && (
                            <span className="font-hindi text-xs text-brand-gold font-medium block">
                              {item.hindiName}
                            </span>
                          )}
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <span className="text-xs bg-brand-cream px-2.5 py-0.5 rounded-md border border-brand-subtle font-semibold text-brand-forest">
                              {item.variantLabel}
                            </span>
                            <span className="text-xs text-ink-secondary">
                              {formatCurrency(item.price)} per pack
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Controls & Line Total */}
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-0 border-brand-subtle/40">
                        {/* Stepper */}
                        <div className="flex items-center border border-brand-subtle rounded-lg bg-white shadow-xs">
                          <button
                            type="button"
                            onClick={() => updateQty(item.sku, item.qty - 1)}
                            className="p-2 hover:bg-brand-cream text-brand-forest transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3.5 text-xs font-bold text-brand-forest select-none min-w-[28px] text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.sku, item.qty + 1)}
                            className="p-2 hover:bg-brand-cream text-brand-forest transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Line Total */}
                        <div className="text-right min-w-[90px]">
                          <span className="font-bold text-base sm:text-lg text-brand-forest block">
                            {formatCurrency(item.price * item.qty)}
                          </span>
                          <span className="text-[10px] text-ink-secondary">Total</span>
                        </div>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={() => removeItem(item.sku)}
                          className="p-2 rounded-lg text-ink-secondary hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Remove item"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Card Actions */}
                <div className="p-4 bg-brand-cream/40 border-t border-brand-subtle flex items-center justify-between text-xs">
                  <Link
                    to="/shop"
                    className="font-semibold text-brand-forest hover:text-brand-gold transition-colors flex items-center gap-1"
                  >
                    <span>← Continue Shopping</span>
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700 underline font-medium cursor-pointer"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              {/* Trust Strip Under Items */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-3.5 rounded-xl border border-brand-subtle flex items-center gap-2.5 text-xs">
                  <Truck className="w-4 h-4 text-brand-gold shrink-0" />
                  <span className="text-ink-secondary">Fast Pan-India Express Delivery</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-brand-subtle flex items-center gap-2.5 text-xs">
                  <Award className="w-4 h-4 text-brand-gold shrink-0" />
                  <span className="text-ink-secondary">100% Traditional Stone-Ground</span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-brand-subtle flex items-center gap-2.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0" />
                  <span className="text-ink-secondary">Secure Razorpay Encryption</span>
                </div>
              </div>
            </div>

            {/* Right Order Summary & Purchase Column */}
            <div className="lg:col-span-4 space-y-6">
              {/* Coupon box */}
              <div className="bg-white p-5 rounded-2xl border border-brand-subtle shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-brand-gold" />
                  <h4 className="font-serif text-sm font-bold text-brand-forest">Apply Promo Code</h4>
                </div>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. WELCOME10"
                    disabled={couponApplied}
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-brand-subtle focus:outline-none uppercase font-semibold"
                  />
                  <button
                    type="submit"
                    disabled={couponApplied}
                    className="bg-brand-forest text-brand-cream hover:bg-brand-forest-dark text-xs font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {couponApplied ? 'Applied' : 'Apply'}
                  </button>
                </form>
                {couponApplied && (
                  <p className="text-xs text-emerald-700 font-semibold mt-2">
                    ✓ Promo code WELCOME10 applied (10% off)!
                  </p>
                )}
                {couponError && (
                  <p className="text-xs text-red-600 mt-2">{couponError}</p>
                )}
              </div>

              {/* Bill Details */}
              <div className="bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-4">
                <h4 className="font-serif text-lg font-bold text-brand-forest border-b border-brand-subtle pb-3">
                  Order Summary (बिल विवरण)
                </h4>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-ink-secondary">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-ink-primary">{formatCurrency(subtotalPaise)}</span>
                  </div>

                  {couponApplied && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Promo Discount (10%)</span>
                      <span>-{formatCurrency(discountPaise)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-ink-secondary">
                    <span>Delivery Charge</span>
                    <span>
                      {isFreeDelivery ? (
                        <span className="text-emerald-700 font-bold uppercase text-[11px]">
                          FREE
                        </span>
                      ) : (
                        formatCurrency(deliveryChargePaise)
                      )}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-brand-subtle flex justify-between items-baseline font-bold text-brand-forest">
                    <span className="text-sm">Total Amount Payable</span>
                    <span className="font-serif text-2xl text-brand-forest">{formatCurrency(finalTotalPaise)}</span>
                  </div>

                  <p className="text-[10px] text-ink-secondary text-right">
                    Inclusive of all central & state taxes (GST)
                  </p>
                </div>

                {/* Primary Purchase / Checkout CTA Button */}
                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('/checkout')}
                    className="w-full bg-brand-forest hover:bg-brand-forest-dark text-brand-cream font-bold py-4 px-6 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg active:scale-98 text-sm cursor-pointer"
                  >
                    <span>Proceed to Purchase ➔</span>
                  </button>

                  <a
                    href={whatsappCartOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm text-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Direct Order via WhatsApp</span>
                  </a>

                  <p className="text-[11px] text-center text-ink-secondary pt-0.5">
                    Instant checkout with Address, UPI, Cards, NetBanking or WhatsApp
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-secondary pt-2 border-t border-brand-subtle/50">
                  <ShieldCheck className="w-4 h-4 text-brand-gold" />
                  <span>100% Guaranteed Safe & Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Cart;

