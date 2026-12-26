import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { fetchPublicSettings } from '../../api/settings.js';

export const HeroSection = ({ scrollToCategories }) => {
  const navigate = useNavigate();

  // Fetch live store settings managed by the Admin Panel
  const { data: settingsData } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
    staleTime: 1000 * 60 * 5, // 5 min cache
  });

  const settings = settingsData?.data;
  const hero = settings?.hero || {};

  // Default to official user-selected hero banner
  const heroImage = hero.image || '/images/hero-banner-official.jpg';
  const title = hero.title || 'Premium Indian Spices';
  const hindiTagline = hero.hindiTagline || 'From Farm To Home';
  const ctaLabel = hero.ctaPrimaryLabel || 'BUY NOW';
  const ctaLink = hero.ctaPrimaryLink || '/shop';
  const overlayText = Boolean(hero.overlayText);

  const handleClick = (e) => {
    if (ctaLink === '#categories') {
      e.preventDefault();
      if (scrollToCategories) {
        scrollToCategories(e);
      } else {
        const el = document.getElementById('categories');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (ctaLink.startsWith('/')) {
      navigate(ctaLink);
    } else {
      window.location.href = ctaLink;
    }
  };

  return (
    <section
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick(e);
        }
      }}
      className="group relative w-full bg-brand-cream md:bg-[#182C1F] border-b border-brand-subtle cursor-pointer select-none overflow-hidden"
      aria-label="OKHARIINDIA - Featured Hero Banner"
      title={`Click to explore ${title}`}
    >
      <div className="w-full relative flex items-center justify-center">
        {/* Full-width banner fitting seamlessly across the entire page */}
        <img
          src={heroImage}
          alt={title}
          className="w-full h-auto max-h-[380px] sm:max-h-[420px] md:max-h-[460px] lg:max-h-[500px] object-cover md:object-contain mx-auto block group-hover:scale-[1.004] transition-transform duration-500 ease-out select-none"
          loading="eager"
          onError={(e) => {
            e.currentTarget.src = '/images/hero-banner-official.jpg';
          }}
        />

        {/* Optional text overlay if enabled in Admin Settings */}
        {overlayText && (
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent flex items-center px-6 sm:px-12 md:px-16 pointer-events-none">
            <div className="max-w-md space-y-2 text-white">
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold leading-tight drop-shadow-md">
                {title}
              </h2>
              <p className="font-hindi text-sm sm:text-base text-white/90 drop-shadow line-clamp-2">
                {hindiTagline}
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A83226] group-hover:bg-[#8B2518] text-white text-xs sm:text-sm font-semibold tracking-wider transition-colors shadow-md">
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSection;
