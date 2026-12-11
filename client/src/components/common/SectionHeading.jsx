import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const SectionHeading = ({
  badge = '',
  title,
  hindiTitle = '',
  subtitle = '',
  linkTo = '',
  linkLabel = 'View All',
  centered = false,
  className = '',
}) => {
  return (
    <div
      className={`mb-5 sm:mb-6 md:mb-7 ${centered ? 'text-center max-w-2xl mx-auto' : 'flex flex-col md:flex-row md:items-end md:justify-between'} ${className}`}
    >
      <div>
        {badge && (
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand-gold bg-brand-gold-light/20 px-2.5 py-0.5 rounded-full mb-2 border border-brand-gold/30">
            {badge}
          </span>
        )}
        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-brand-forest font-bold leading-tight">
          {title}
        </h2>
        {hindiTitle && (
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            {hindiTitle}
          </p>
        )}
        {subtitle && (
          <p className="text-ink-secondary text-sm sm:text-base mt-2 max-w-xl font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {linkTo && !centered && (
        <div className="mt-4 md:mt-0">
          <Link
            to={linkTo}
            className="inline-flex items-center text-sm font-semibold text-brand-forest hover:text-brand-gold transition-colors group"
          >
            <span>{linkLabel}</span>
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default SectionHeading;

