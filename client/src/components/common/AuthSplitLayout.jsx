import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';

/**
 * AuthSplitLayout — Clean split-screen auth window with a gradient brand panel
 * & illustration on the left and a centered white form canvas with a top-right
 * curved logo corner on the right.
 */
export const AuthSplitLayout = ({
  panelHeading,
  panelSubtitle,
  formTitle,
  children,
}) => {
  return (
    <div className="min-h-[84vh] grid grid-cols-1 lg:grid-cols-12 bg-white border-t border-brand-subtle">
      {/* Left Gradient Showcase Panel */}
      <aside className="lg:col-span-4 xl:col-span-4 relative overflow-hidden bg-gradient-to-b from-[#173524] via-[#27563B] to-[#C8E0D1] text-white px-7 sm:px-10 py-10 sm:py-14 flex flex-col justify-between min-h-[260px] lg:min-h-full">
        <div className="relative z-10 my-auto pt-4 lg:pt-12 max-w-xs space-y-3">
          <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold bg-white/10 px-2.5 py-1 rounded">
            OKHARIINDIA
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug text-white">
            {panelHeading}
          </h2>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            {panelSubtitle}
          </p>
          <p className="font-hindi text-xs text-brand-gold font-medium pt-0.5">
            हमारे खेतों से आपके घर तक
          </p>
        </div>

        {/* Clean Vector Cart & Harvest Boxes Illustration (matching reference) */}
        <div className="relative z-10 pt-6 flex justify-center lg:justify-start" aria-hidden="true">
          <svg viewBox="0 0 260 155" className="w-52 sm:w-60 h-auto drop-shadow-sm">
            {/* Subtle background globe motif */}
            <circle cx="58" cy="72" r="36" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            <ellipse cx="58" cy="72" rx="18" ry="36" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <line x1="22" y1="72" x2="94" y2="72" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <line x1="27" y1="54" x2="89" y2="54" stroke="rgba(255,255,255,0.18)" strokeWidth="1.3" />
            <line x1="27" y1="90" x2="89" y2="90" stroke="rgba(255,255,255,0.18)" strokeWidth="1.3" />

            {/* Dotted motion trail */}
            <path
              d="M2 114 Q42 132 78 134"
              fill="none"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="2.5"
              strokeDasharray="5 6"
              strokeLinecap="round"
            />

            {/* Ground shadow */}
            <ellipse cx="144" cy="138" rx="46" ry="5" fill="rgba(15,40,26,0.25)" />

            {/* Spice / Gift packages inside cart */}
            <rect x="115" y="46" width="38" height="36" rx="2" fill="#D96B43" />
            <rect x="131" y="46" width="6" height="36" fill="#F2C14E" />
            <rect x="115" y="54" width="38" height="5" fill="#F2C14E" />
            <path
              d="M134 46 C126 34 118 42 126 46 M134 46 C142 34 150 42 142 46"
              fill="none"
              stroke="#F2C14E"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            <rect x="108" y="84" width="34" height="24" rx="2" fill="#E3B23C" />
            <rect x="145" y="80" width="36" height="28" rx="2" fill="#C94C38" />
            <rect x="160" y="80" width="5" height="28" fill="#FAF6EE" />

            {/* Minimal Shopping Cart Frame */}
            <path
              d="M66 56 L86 56 L104 114 L184 114 L196 74 L92 74"
              fill="none"
              stroke="#1E2923"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="100" y1="94" x2="189" y2="94" stroke="#1E2923" strokeWidth="3" />
            <line x1="118" y1="74" x2="122" y2="114" stroke="#1E2923" strokeWidth="3" />
            <line x1="142" y1="74" x2="144" y2="114" stroke="#1E2923" strokeWidth="3" />
            <line x1="166" y1="74" x2="164" y2="114" stroke="#1E2923" strokeWidth="3" />
            {/* Handle */}
            <line x1="60" y1="56" x2="72" y2="56" stroke="#1E2923" strokeWidth="7" strokeLinecap="round" />
            {/* Lower rail + wheels */}
            <path
              d="M104 114 L100 126 L180 126"
              fill="none"
              stroke="#1E2923"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="110" cy="134" r="6" fill="#2A3A32" />
            <circle cx="110" cy="134" r="2.2" fill="#FAF6EE" />
            <circle cx="172" cy="134" r="6" fill="#2A3A32" />
            <circle cx="172" cy="134" r="2.2" fill="#FAF6EE" />
          </svg>
        </div>
      </aside>

      {/* Right Crisp White Form Canvas */}
      <div className="lg:col-span-8 xl:col-span-8 relative flex flex-col justify-center px-6 sm:px-12 py-14 sm:py-16 overflow-hidden">
        {/* Top-Right Soft Curved Organic Blob Accent + Brand Logo */}
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -top-10 -right-10 w-64 h-44 rounded-bl-[6rem] bg-[#E8F1EB]"
        />
        <Link
          to="/"
          className="sm:absolute sm:top-6 sm:right-7 z-10 inline-flex items-center self-end mb-6 sm:mb-0"
          aria-label="Okhariindia Home"
        >
          <BrandLogo variant="light" size="sm" />
        </Link>

        <div className="relative z-10 max-w-sm w-full mx-auto space-y-6">
          <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-brand-forest text-center">
            {formTitle}
          </h1>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthSplitLayout;
