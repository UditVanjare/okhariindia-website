import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export const Toast = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
      <div className="bg-brand-forest text-brand-cream px-5 py-3.5 rounded-xl shadow-elevated border border-brand-gold/40 flex items-center space-x-3">
        <CheckCircle2 className="w-5 h-5 text-brand-gold flex-shrink-0" />
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
};

export default Toast;

