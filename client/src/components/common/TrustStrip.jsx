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
    <div className={`bg-brand-cream-alt/70 border-y border-brand-subtle py-3.5 sm:py-4 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 text-center md:text-left">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left space-y-2 sm:space-y-0 sm:space-x-3"
              >
                <div className="w-10 h-10 rounded-full bg-brand-forest/10 flex items-center justify-center text-brand-forest flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-forest" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-brand-forest uppercase tracking-wider">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-snug">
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

