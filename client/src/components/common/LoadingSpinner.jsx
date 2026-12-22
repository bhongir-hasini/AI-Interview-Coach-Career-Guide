import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({
  message = 'Loading...',
  submessage = '',
  size = 'lg',
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="relative mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-brand-blue/20 border-t-brand-blue animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-brand-purple animate-pulse" />
        </div>
      </div>
      <p className="text-slate-200 font-medium text-base">{message}</p>
      {submessage && (
        <p className="text-slate-400 text-xs mt-1 max-w-sm">{submessage}</p>
      )}
    </div>
  );
};
