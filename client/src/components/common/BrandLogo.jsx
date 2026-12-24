import React, { useId } from 'react';

/**
 * BrandLogo — Renders the official OKHARIINDIA mark (mortar & pestle framed inside
 * the signature "O" ring + "khariindia.™" wordmark and optional Hindi tagline).
 */
export const BrandLogo = ({
  variant = 'light',
  size = 'md',
  showTagline = false,
  tagline = 'हमारे खेतों से आपके घर तक',
  className = '',
  centered = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const isDark = variant === 'dark';

  const sizeMap = {
    sm: {
      word: 'text-lg sm:text-xl',
      tagline: 'text-[9px] sm:text-[10px]',
    },
    md: {
      word: 'text-[18px] sm:text-[26px]',
      tagline: 'text-[9px] sm:text-[11px]',
    },
    lg: {
      word: 'text-[26px] sm:text-[34px]',
      tagline: 'text-xs',
    },
  };

  const s = sizeMap[size] || sizeMap.md;

  const ringGradId = `okhariRing_${uid}`;
  const bowlGradId = `okhariBowl_${uid}`;

  return (
    <div
      className={`inline-flex flex-col ${centered ? 'items-center' : 'items-start'} select-none ${className}`}
    >
      {/* Emblem ("O" with Mortar & Pestle) seamlessly joined to "khariindia.™" */}
      <div
        className={`inline-flex items-baseline font-sans font-extrabold tracking-tight leading-none ${s.word} ${
          isDark ? 'text-white' : 'text-brand-forest'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          className="inline-block w-[0.82em] h-[0.82em] translate-y-[0.07em] mr-[0.01em] shrink-0"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={ringGradId} x1="15" y1="10" x2="85" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDark ? '#FFFFFF' : '#264E38'} />
              <stop offset="55%" stopColor={isDark ? '#D7E0E3' : '#1B3B2B'} />
              <stop offset="100%" stopColor={isDark ? '#9BA8AD' : '#10251A'} />
            </linearGradient>
            <linearGradient id={bowlGradId} x1="25" y1="42" x2="75" y2="85" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDark ? '#F7F9FA' : '#C59B43'} />
              <stop offset="65%" stopColor={isDark ? '#C0CACD' : '#A9802C'} />
              <stop offset="100%" stopColor={isDark ? '#7E8D91' : '#85611B'} />
            </linearGradient>
          </defs>

          {/* Outer circular "O" ring flush with edges */}
          <circle
            cx="50"
            cy="50"
            r="41.5"
            fill="none"
            stroke={`url(#${ringGradId})`}
            strokeWidth="15"
          />

          {/* Pestle angled upward-right */}
          <path
            d="M46 53 L64 26 C66.2 22.5 70.8 23 72.5 25.8 C74 28.4 72.8 32 69.6 34.5 L54.5 55 Z"
            fill={`url(#${bowlGradId})`}
            stroke={isDark ? '#1B3B2B' : '#FAF6EE'}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Mortar rim & bowl */}
          <rect
            x="24"
            y="48"
            width="52"
            height="6.5"
            rx="3.2"
            fill={`url(#${ringGradId})`}
            stroke={isDark ? '#1B3B2B' : '#FAF6EE'}
            strokeWidth="1.5"
          />
          <path
            d="M27.5 54.5 C27.5 69.5 36.5 77 50 77 C63.5 77 72.5 69.5 72.5 54.5 Z"
            fill={`url(#${bowlGradId})`}
            stroke={isDark ? '#1B3B2B' : '#FAF6EE'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect
            x="37"
            y="76"
            width="26"
            height="5.5"
            rx="2.75"
            fill={`url(#${ringGradId})`}
          />
        </svg>

        <span>khariindia</span>
        <span className="text-brand-gold">.</span>
        <sup
          className={`relative -top-[1.15em] ml-[0.1em] text-[0.34em] font-bold tracking-normal leading-none ${
            isDark ? 'text-white/80' : 'text-brand-forest/75'
          }`}
        >
          TM
        </sup>
      </div>

      {/* Slogan below logo flanked by subtle lines */}
      {showTagline && (
        <div className="flex items-center gap-1.5 mt-1 w-full">
          <span
            aria-hidden="true"
            className={`h-px flex-1 max-w-[14px] ${
              isDark ? 'bg-brand-gold/70' : 'bg-brand-gold/80'
            }`}
          />
          <span
            className={`font-hindi font-semibold tracking-wide whitespace-nowrap leading-none ${s.tagline} ${
              isDark ? 'text-brand-gold' : 'text-brand-gold'
            }`}
          >
            {tagline}
          </span>
          <span
            aria-hidden="true"
            className={`h-px flex-1 max-w-[14px] ${
              isDark ? 'bg-brand-gold/70' : 'bg-brand-gold/80'
            }`}
          />
        </div>
      )}
    </div>
  );
};

export default BrandLogo;
