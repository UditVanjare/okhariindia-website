import React from 'react';
import { Leaf, Award, ShieldCheck, HeartHandshake, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { paiseToRupees } from '../../utils/formatCurrency.js';

export const TrustStrip = ({ className = '' }) => {
  const { freeDeliveryEnabled, freeShippingThresholdPaise } = useCart();

  const pillars = [
    {
      icon: Leaf,
      title: '100% Pure & Natural',
      desc: 'Zero chemical additives or synthetic colorants',
    },
    {
      icon: Award,
      title: 'Stone Ground Tradition',
      desc: 'Cold milled to retain vital essential oils',
    },
    {
      icon: ShieldCheck,
      title: 'No Preservatives',
      desc: 'Uncompromised authentic kitchen purity',
    },
    {
      icon: HeartHandshake,
      title: 'Direct Farm Sourcing',
      desc: 'Fair partnership with native Indian farmers',
    },
    {
      icon: Truck,
      title: freeDeliveryEnabled
        ? `Free Shipping > ₹${paiseToRupees(freeShippingThresholdPaise || 99900)}`
        : 'Pan-India Delivery',
      desc: freeDeliveryEnabled
        ? 'Pan-India fresh doorstep delivery'
        : 'Safe, tracked express doorstep shipping',
    },
  ];

  return (
    <div className={`bg-brand-cream-alt/75 border-y border-brand-subtle py-2 sm:py-3 ${className}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex lg:grid lg:grid-cols-5 items-center lg:items-start gap-4 sm:gap-5 overflow-x-auto no-scrollbar">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-2 sm:gap-2.5 shrink-0 lg:shrink"
              >
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest shrink-0">
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-forest" />
                </div>
                <div>
                  <h4 className="text-[11px] sm:text-xs font-semibold text-brand-forest uppercase tracking-wide whitespace-nowrap lg:whitespace-normal leading-tight">
                    {pillar.title}
                  </h4>
                  <p className="hidden lg:block text-[11px] text-ink-secondary mt-0.5 leading-snug">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;

