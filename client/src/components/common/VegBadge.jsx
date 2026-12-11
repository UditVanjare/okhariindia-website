import React from 'react';

/**
 * Standard Indian Vegetarian food indicator symbol
 * Green bordered square containing a solid green circle
 */
export const VegBadge = ({ className = 'w-4 h-4' }) => {
  return (
    <div
      className={`border border-[#1E7E34] p-[2px] rounded-[3px] flex items-center justify-center bg-white ${className}`}
      title="100% Vegetarian"
      aria-label="Vegetarian product"
    >
      <div className="w-full h-full rounded-full bg-[#1E7E34]" />
    </div>
  );
};

export default VegBadge;

