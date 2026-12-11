import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Quote, Heart, Sparkles } from 'lucide-react';

export const Founder = () => {
  return (
    <>
      <Helmet>
        <title>Founder&apos;s Vision & Journey — OKHARIINDIA</title>
        <meta
          name="description"
          content="Read the story of OKHARIINDIA's founders: our passion for native Indian food heritage and unadulterated kitchen purity."
        />
      </Helmet>

      {/* Header */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Leadership & Vision
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            Founder&apos;s Journal
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            परंपरा, विश्वास और शुद्धता का संकल्प
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {/* Founder Portrait & Pull Quote */}
        <div className="flex flex-col sm:flex-row gap-8 items-center bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs">
          <div className="w-48 h-56 rounded-xl overflow-hidden border-2 border-brand-gold/40 flex-shrink-0 shadow-md">
            <img
              src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80"
              alt="Founder of OKHARIINDIA"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-3 text-center sm:text-left">
            <Quote className="w-8 h-8 text-brand-gold opacity-60 mx-auto sm:mx-0" />
            <blockquote className="font-serif text-lg sm:text-xl font-bold text-brand-forest leading-snug">
              &ldquo;When you feed a family, you are not merely offering calories; you are shaping their vitality, mood, and peace of mind.&rdquo;
            </blockquote>
            <div>
              <span className="font-serif text-base font-bold text-brand-forest block">
                Founding Leadership
              </span>
              <span className="text-xs text-ink-secondary">
                OKHARIINDIA Heritage Foods
              </span>
            </div>
          </div>
        </div>

        {/* Long form Story Essay */}
        <div className="prose prose-sm sm:prose-base text-ink-secondary leading-relaxed space-y-6">
          <p>
            Growing up in northern India, food was never an afterthought. Every morning began with the rhythmic thud of the stone pestle in the courtyard, where mustard seeds, cumin, and ginger were being gently bruised for the noon meal. The aroma of cold-pressed oils sizzling in iron skillets was a natural clock signaling that all was right with the world.
          </p>

          <p>
            Decades later, living in the bustling capital city, I noticed something deeply disturbing. The turmeric powder bought from modern grocery aisles stained hands with neon chemical dyes, yet lacked any real earthy flavor. The garam masala smelled flat and dusty. Store-bought roasted snacks were coated in unhealthy hydrogenated fats. We had traded the health and culinary soul of our mothers and grandmothers for corporate packaging and synthetic preservatives.
          </p>

          <p>
            That realization became our obsession. We left corporate cubicles to spend months traveling across rural India—from the fog-covered terraced hills of Meghalaya where women still hand-harvest Lakadong turmeric rhizomes, to the serene wetlands of Darbhanga where farmers dive into ponds to collect pristine fox nuts (makhana).
          </p>

          <div className="bg-[#FAF6EE] p-6 rounded-xl border border-brand-subtle my-6 not-prose">
            <p className="font-serif text-lg font-bold text-brand-forest">
              Our Unconditional Promise to Every Indian Home:
            </p>
            <ul className="text-xs text-brand-forest mt-3 space-y-2 font-medium">
              <li>• If an ingredient contains a chemical or preservative, it will never enter our doors.</li>
              <li>• We will grind our spices on traditional stone rollers, never high-speed burning pulverizers.</li>
              <li>• We will never compromise farmer fairness for short-term profit.</li>
            </ul>
          </div>

          <p>
            Every jar of OKHARIINDIA spices, every pack of roasted makhana, and every cup of kadak chai represents that stubborn refusal to compromise. We are proud to welcome your family into our harvest circle.
          </p>
        </div>

        {/* Founder Signature */}
        <div className="pt-8 border-t border-brand-subtle flex flex-col items-center sm:items-start space-y-1">
          <span className="text-xs uppercase tracking-widest text-ink-secondary font-semibold">
            With warmest blessings and good health,
          </span>
          <span className="font-script text-4xl sm:text-5xl text-brand-forest pt-2">
            The Founders of OKHARIINDIA
          </span>
          <span className="font-hindi text-xs text-brand-gold font-medium mt-1">
            स्वाद भी, सेहत भी, संस्कार भी
          </span>
        </div>
      </div>
    </>
  );
};

export default Founder;

