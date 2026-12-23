import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Leaf,
  ShieldCheck,
  Users,
  Cog,
  HeartHandshake,
  MapPin,
  Phone,
  Mail,
  Instagram,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const OurStory = () => {
  return (
    <>
      <Helmet>
        <title>Our Story &amp; Heritage — OKHARIINDIA Pure Foods</title>
        <meta
          name="description"
          content="OKHARIINDIA — Purity, Quality, Trust. Discover Betul district's trusted spice facility blending traditional methods with modern machinery, directly sourced from Madhya Pradesh farmers."
        />
      </Helmet>

      {/* Header Banner */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-gold bg-white px-3.5 py-1 rounded-full border border-brand-subtle">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Purity · Quality · Trust</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-3">
            The Story Behind OKHARIINDIA
          </h1>
          <p className="text-sm sm:text-base font-semibold text-brand-gold tracking-wide mt-2">
            Connected to Tradition, Recognized for Quality — From Our Farms to Your Home
          </p>
          <p className="font-hindi text-sm sm:text-base text-brand-forest/80 font-medium mt-1">
            परंपरा से जुड़ाव, गुणवत्ता से पहचान — हमारे खेतों से आपके घर तक!
          </p>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl mx-auto leading-relaxed">
            Reviving the true taste and integrity of the Indian kitchen with stone-ground and traditionally pounded spices crafted in Dhamangaon, Betul, Madhya Pradesh.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16">
        {/* Did You Know / Core Truth Callout */}
        <div className="bg-brand-forest text-brand-cream rounded-3xl p-6 sm:p-10 shadow-premium grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-brand-gold bg-white/10 px-3 py-1 rounded-full">
              Did You Know?
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
              Where Does the Real Taste of Your Food Come From?
            </h2>
            <p className="font-hindi text-xs sm:text-sm text-brand-gold font-medium">
              क्या आप जानते हैं... आपके खाने का असली स्वाद शुद्धता, गुणवत्ता और सही मसालों से आता है!
            </p>
            <p className="text-sm sm:text-base text-brand-cream/85 leading-relaxed">
              It comes from <strong className="text-brand-gold">purity</strong>,{' '}
              <strong className="text-brand-gold">quality</strong>, and the{' '}
              <strong className="text-brand-gold">right spices</strong>. Our purpose is not just to enhance the flavor of your meals, but to bring uncompromising quality, purity, and trust straight to your kitchen.
            </p>
          </div>
          <div className="lg:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-brand-gold font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Family Health Promise</span>
            </div>
            <p className="text-xs text-brand-cream/85 leading-relaxed">
              Never compromise on quality. Stay away from adulterated spices — choose pure, authentic ingredients and care for your family&apos;s health.
            </p>
            <p className="font-hindi text-[11px] text-brand-gold/95 leading-relaxed pt-1.5 border-t border-white/10">
              गुणवत्ता से समझौता न करें। मिलावटी मसालों से बचें, अपना और अपने परिवार की सेहत का ध्यान रखें।
            </p>
          </div>
        </div>

        {/* Section 1: The Lost Soul of Spices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-forest">
              Chapter I · The Origin
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Traditional Wisdom Meets Modern Craftsmanship
            </h2>
            <p className="font-hindi text-xs sm:text-sm text-brand-gold font-medium">
              जहाँ आधुनिक मशीनों की तकनीक और पारंपरिक तरीकों का अनुभव मिलकर तैयार करते हैं स्वादिष्ट मसाले।
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Decades ago, every Indian home relied on the traditional stone mortar and pestle (the <em>Okhari</em>). Spices were pounded gently in small batches, filling entire neighborhoods with the rich aroma of intact natural oils.
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              When high-speed industrial steel mills took over, excessive heat evaporated delicate essential oils and artificial fillers became common. At OKHARIINDIA, the precision of modern machinery meets decades of traditional experience so you get pure, aromatic, deeply flavorful spices without compromise.
            </p>
          </div>
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-premium border-2 border-brand-subtle">
            <img
              src="/images/story-traditional-chakki.jpg"
              alt="Artisan hand-grinding golden turmeric on a traditional stone chakki"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Section 2: Betul Identity & Farmer Partnership */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-premium border-2 border-brand-subtle order-2 md:order-1">
            <img
              src="/images/story-betul-spices.jpg"
              alt="Freshly pounded pure spices in wooden bowls at our Betul spice workshop"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4 order-1 md:order-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              Chapter II · Rooted in Betul, Madhya Pradesh
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Giving Spices a New Identity from Betul District
            </h2>
            <p className="font-hindi text-xs sm:text-sm text-brand-gold font-medium">
              अब बैतूल जिले में मसालों की दुनिया को मिल रही है एक नई पहचान!
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Recognized as one of Betul district&apos;s most trusted spice facilities, our unit in Dhamangaon partners directly with small and large farmers across Madhya Pradesh alongside iconic single-origin harvests from across India.
            </p>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Every batch is prepared using traditional pounding and slow-grinding principles paired with hygienic modern equipment — locking in natural color, volatile essential oils, and authentic farm-fresh potency from our fields to your home.
            </p>
          </div>
        </div>

        {/* Core Strengths from Our Betul Facility */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-brand-forest/10 text-brand-forest flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Empowered by Local Farmers
            </h3>
            <p className="font-hindi text-[11px] text-brand-gold font-medium">
              मध्यप्रदेश (बैतूल) के छोटे-बड़े किसानों द्वारा तैयार मसाले
            </p>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Spices cultivated and sourced directly from dedicated small and large farming families across Betul, Madhya Pradesh and India&apos;s finest agro-belts.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center">
              <Cog className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Traditional Craft &amp; Modern Tech
            </h3>
            <p className="font-hindi text-[11px] text-brand-gold font-medium">
              आधुनिक मशीनों के साथ पारंपरिक तरीके से बनाए गए स्वादिष्ट मसाले
            </p>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Low-heat pounding and grinding machinery inspired by traditional okhali techniques preserves authentic taste, aroma, and medicinal richness.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Our Core Purpose
            </h3>
            <p className="font-hindi text-[11px] text-brand-gold font-medium">
              हमारा उद्देश्य — सिर्फ स्वाद नहीं, गुणवत्ता, शुद्धता और भरोसा भी
            </p>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Beyond enhancing every recipe, we exist to deliver verified quality, zero-adulteration purity, and lasting trust to every household.
            </p>
          </div>
        </div>

        {/* Three Pillars Cards */}
        <div className="bg-[#FAF6EE] p-8 sm:p-12 rounded-3xl border border-brand-subtle text-center space-y-8">
          <div className="max-w-xl mx-auto">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Our Three Sacred Values
            </h3>
            <p className="text-sm text-brand-gold font-semibold mt-1">
              Authentic Taste · Pure Health · Heritage Values
            </p>
            <p className="font-hindi text-xs text-brand-forest/75 font-medium mt-0.5">
              स्वाद · शुद्धता व सेहत · परंपरा और संस्कार
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-forest text-brand-cream flex items-center justify-center font-bold text-xs">
                01
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                Authentic Taste <span className="font-hindi text-brand-gold text-xs font-medium">(असली स्वाद)</span>
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Unmistakable aroma and deep culinary satisfaction. Just a pinch of OKHARIINDIA delivers the richness that commercial powders lose during high-heat milling.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-gold text-white flex items-center justify-center font-bold text-xs">
                02
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                Pure Health <span className="font-hindi text-brand-gold text-xs font-medium">(शुद्धता व सेहत)</span>
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                100% free from artificial dyes, starch fillers, and chemical preservatives — nutrient-dense spices crafted to protect your family&apos;s everyday wellbeing.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs space-y-2">
              <span className="w-8 h-8 rounded-full bg-brand-forest-dark text-brand-cream flex items-center justify-center font-bold text-xs">
                03
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">
                Heritage Values <span className="font-hindi text-brand-gold text-xs font-medium">(परंपरा से जुड़ाव)</span>
              </h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Honoring traditional Indian food wisdom while empowering rural farming families with fair, long-term partnerships.
              </p>
            </div>
          </div>
        </div>

        {/* Facility Location & Connect Footer Card */}
        <div className="bg-white rounded-3xl border border-brand-subtle p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-gold">
              <Leaf className="w-3.5 h-3.5" />
              <span>Our Betul Spice Processing Unit</span>
            </span>
            <h3 className="font-serif text-xl font-bold text-brand-forest">
              OKHARIINDIA — From Our Farms to Your Home
            </h3>
            <p className="font-hindi text-xs text-brand-gold font-medium">
              हमारे खेतों से आपके घर तक!
            </p>
            <div className="flex items-start gap-2 pt-1">
              <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
              <span>
                236 P.H. No. 72, House No. 189 to End, Dhamangaon, Betul, Madhya Pradesh - 460220
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Phone className="w-3.5 h-3.5 text-brand-gold" />
                <a href="tel:+918989525595" className="hover:text-brand-forest transition-colors">
                  +91 89895 25595
                </a>
                <span className="text-ink-secondary/40">|</span>
                <a href="tel:+917898174528" className="hover:text-brand-forest transition-colors">
                  +91 78981 74528
                </a>
              </span>
              <a
                href="mailto:okhariindia@gmail.com"
                className="inline-flex items-center gap-1.5 hover:text-brand-forest transition-colors font-medium"
              >
                <Mail className="w-3.5 h-3.5 text-brand-gold" />
                <span>okhariindia@gmail.com</span>
              </a>
              <a
                href="https://instagram.com/okhariindia"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-brand-forest transition-colors font-medium"
              >
                <Instagram className="w-3.5 h-3.5 text-brand-gold" />
                <span>@okhariindia</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-5 py-3 rounded-xl transition-colors"
            >
              <span>Explore Pure Spices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 border border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-brand-cream text-xs font-semibold px-5 py-3 rounded-xl transition-colors"
            >
              <span>Connect Us</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default OurStory;

