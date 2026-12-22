import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-brand-blue hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 focus:ring-blue-500 border border-blue-500/30',
    purple:
      'bg-brand-purple hover:bg-purple-600 text-white shadow-lg shadow-purple-500/20 focus:ring-purple-500 border border-purple-500/30',
    emerald:
      'bg-brand-emerald hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 focus:ring-emerald-500 border border-emerald-500/30',
    secondary:
      'bg-dark-800 hover:bg-dark-750 text-slate-200 border border-slate-700/60 focus:ring-slate-500',
    outline:
      'bg-transparent hover:bg-dark-800/60 text-slate-300 hover:text-white border border-slate-700 focus:ring-slate-500',
    danger:
      'bg-brand-rose hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 focus:ring-rose-500 border border-rose-500/30',
    ghost:
      'bg-transparent hover:bg-dark-800/80 text-slate-400 hover:text-slate-100 focus:ring-slate-500',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4" />
      ) : null}
      {children}
    </button>
  );
};
