import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Leaf, Award, Heart, Shield, Sparkles } from 'lucide-react';

export const OurStory = () => {
  return (
    <>
      <Helmet>
        <title>Our Story & Heritage — OKHARIINDIA Pure Foods</title>
        <meta
          name="description"
          content="Learn how OKHARIINDIA preserves authentic Indian stone-ground spices, single-estate teas, and pure ancestral food values."
        />
      </Helmet>

      {/* Header Banner */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Heritage & Roots
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            The Story Behind OKHARIINDIA
          </h1>
          <p className="font-hindi text-lg sm:text-xl text-brand-gold font-medium mt-2">
            स्वाद भी, सेहत भी, संस्कार भी
          </p>
          <p className="text-sm sm:text-base text-ink-secondary mt-4 max-w-2xl mx-auto leading-relaxed">
            Reviving the pristine integrity of the traditional Indian kitchen through stone-ground spices, single-origin harvests, and sacred food traditions.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Section 1: The Lost Soul of Spices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-forest">
              Chapter I · The Origin
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              What Happened to the Real Aroma of Spices?
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Decades ago, every Indian home had a traditional stone mortar or pestle (the <em>Okhari</em>). Spices were pounded gently by hand in small batches. The room would fill with an intoxicating natural perfume of volatile oils that could be smelled across the entire street.
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              When modern industrial mills took over, speed replaced craftsmanship. High-speed steel pulverizers generate intense frictional heat (exceeding 85°C), evaporating essential oils and destroying natural medicinal bio-compounds like curcumin and piperine. Worse, synthetic dyes and starch fillers became industry standard.
            </p>
          </div>
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-premium border-2 border-brand-subtle">
            <img
              src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
              alt="Traditional Indian spice grinder"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Section 2: Reclaiming the Okhari */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center md:flex-row-reverse">
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-premium border-2 border-brand-subtle order-2 md:order-1">
            <img
              src="https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80"
              alt="Natural whole spices and turmeric"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4 order-1 md:order-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              Chapter II · The Mission
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Reclaiming the Pure Harvest
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              OKHARIINDIA was founded to turn back the clock. We journeyed directly to the native agricultural belts of India: the high mountain peaks of Meghalaya for high-curcumin Lakadong turmeric, Ramganj Mandi for fragrant coriander, Idukki in Kerala for bold green cardamom, and the wetlands of North Bihar for grade-A lotus seeds.
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              By deploying slow stone-roller grinding mechanisms that stay cool throughout the milling cycle, our spices retain 100% of their therapeutic volatile oils, natural colors, and authentic digestive fire (<em>Agni</em>).
            </p>
          </div>
        </div>

        {/* Three Pillars Cards */}
        <div className="bg-[#FAF6EE] p-8 sm:p-12 rounded-3xl border border-brand-subtle text-center space-y-8">
          <div className="max-w-xl mx-auto">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Our Triad of Sacred Values
            </h3>
            <p className="font-hindi text-base text-brand-gold mt-1">
              स्वाद (Taste) · सेहत (Health) · संस्कार (Tradition)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-forest text-brand-cream flex items-center justify-center font-bold text-xs">
                १
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                स्वाद (Authentic Taste)
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Unmistakable aroma and deep culinary satisfaction. A pinch of OKHARIINDIA delivers the potency that requires spoonfuls of commercial powders.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-gold text-white flex items-center justify-center font-bold text-xs">
                २
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                सेहत (Pure Health)
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Verified zero pesticide residues, zero synthetic food dyes (Sudan/Metanil free), and nutrient-dense processing that supports holistic family wellness.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-forest-dark text-brand-cream flex items-center justify-center font-bold text-xs">
                ३
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                संस्कार (Heritage Values)
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Respecting native farmers with fair livelihoods and preserving India&apos;s ancient culinary wisdom for future generations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OurStory;

