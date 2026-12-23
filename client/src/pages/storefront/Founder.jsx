import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Quote, ShieldCheck } from 'lucide-react';

export const Founder = () => {
  return (
    <>
      <Helmet>
        <title>Leadership &amp; Co-Founder — Diptesh Vanjare | OKHARIINDIA</title>
        <meta
          name="description"
          content="Meet Diptesh Vanjare, Co-Founder of OKHARIINDIA — a premium spices brand rooted in Dhamangaon, Betul, Madhya Pradesh. हमारे खेतों से आपके घर तक।"
        />
      </Helmet>

      {/* Header */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Leadership &amp; Vision
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            Co-Founder&apos;s Note
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            परंपरा से जुड़ाव, गुणवत्ता से पहचान
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {/* Co-Founder Identity & Pull Quote */}
        <div className="flex flex-col sm:flex-row gap-8 items-center bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs">
          <div className="w-48 h-56 rounded-xl bg-gradient-to-br from-brand-forest to-brand-forest-dark text-brand-cream border-2 border-brand-gold/50 flex-shrink-0 shadow-md flex flex-col items-center justify-center p-4 text-center">
            <div className="w-16 h-16 rounded-full bg-white/10 border border-brand-gold/40 flex items-center justify-center font-serif text-2xl font-bold text-brand-gold mb-3">
              DV
            </div>
            <span className="font-serif text-base font-bold leading-tight">Diptesh Vanjare</span>
            <span className="text-[11px] uppercase tracking-widest text-brand-gold font-semibold mt-1">
              Co-Founder
            </span>
            <span className="text-[11px] text-brand-cream/75 mt-2">Betul, Madhya Pradesh</span>
          </div>
          <div className="space-y-3 text-center sm:text-left">
            <Quote className="w-8 h-8 text-brand-gold opacity-60 mx-auto sm:mx-0" />
            <blockquote className="font-serif text-lg sm:text-xl font-bold text-brand-forest leading-snug">
              &ldquo;True flavor comes from purity, quality, and honest spices — never compromise on what reaches your family&apos;s kitchen.&rdquo;
            </blockquote>
            <div>
              <span className="font-serif text-base font-bold text-brand-forest block">
                Diptesh Vanjare
              </span>
              <span className="text-xs text-ink-secondary">
                Co-Founder, OKHARIINDIA · Premium Spices Brand
              </span>
            </div>
          </div>
        </div>

        {/* Brand Story Essay */}
        <div className="prose prose-sm sm:prose-base text-ink-secondary leading-relaxed space-y-6">
          <p>
            Rooted in the agricultural heartland of Dhamangaon in Betul, Madhya Pradesh, we saw firsthand how hard local farmers work to cultivate aromatic, high-potency crops — and how often those pure ingredients lose their character before reaching Indian kitchens through commercial supply chains.
          </p>

          <p>
            At OKHARIINDIA, we built a trusted spice processing facility right in Betul District where traditional pounding and slow-grinding principles work hand-in-hand with hygienic modern machinery. By bridging small and large local farmers directly with households, we preserve natural oils, rich aroma, and authentic culinary potency without artificial dyes or fillers.
          </p>

          <div className="bg-[#FAF6EE] p-6 rounded-xl border border-brand-subtle my-6 not-prose">
            <p className="font-serif text-lg font-bold text-brand-forest flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-gold shrink-0" />
              <span>Our Promise — From Our Farms to Your Home:</span>
            </p>
            <ul className="text-xs text-brand-forest mt-3 space-y-2 font-medium">
              <li>• Zero adulteration — never artificial colorants, starch fillers, or chemical shortcuts.</li>
              <li>• Traditional spice wisdom combined with clean modern pounding &amp; grinding machinery.</li>
              <li>• Direct partnerships supporting small and large farmers of Betul and India&apos;s finest spice belts.</li>
            </ul>
          </div>

          <p>
            Every pack bearing the OKHARIINDIA name stands for Purity, Quality, and Trust — bringing the real taste of Indian harvests from our fields straight to your home.
          </p>
        </div>

        {/* Founder Signature */}
        <div className="pt-8 border-t border-brand-subtle flex flex-col items-center sm:items-start space-y-1">
          <span className="text-xs uppercase tracking-widest text-ink-secondary font-semibold">
            With gratitude &amp; commitment to purity,
          </span>
          <span className="font-script text-4xl sm:text-5xl text-brand-forest pt-2">
            Diptesh Vanjare
          </span>
          <span className="text-xs font-semibold text-ink-secondary">Co-Founder, OKHARIINDIA</span>
          <span className="font-hindi text-xs text-brand-gold font-medium mt-1">
            हमारे खेतों से आपके घर तक
          </span>
        </div>
      </div>
    </>
  );
};

export default Founder;

