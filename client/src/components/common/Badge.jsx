import React from 'react';

export const Badge = ({
  children,
  variant = 'blue',
  size = 'md',
  className = '',
  icon: Icon,
}) => {
  const variantStyles = {
    emerald: 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60 shadow-sm shadow-emerald-900/20',
    rose: 'bg-rose-950/60 text-rose-400 border-rose-800/60 shadow-sm shadow-rose-900/20',
    blue: 'bg-blue-950/60 text-blue-400 border-blue-800/60 shadow-sm shadow-blue-900/20',
    purple: 'bg-purple-950/60 text-purple-300 border-purple-800/60 shadow-sm shadow-purple-900/20',
    amber: 'bg-amber-950/60 text-amber-300 border-amber-800/60 shadow-sm shadow-amber-900/20',
    cyan: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60 shadow-sm shadow-cyan-900/20',
    slate: 'bg-slate-800/70 text-slate-300 border-slate-700/60',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-medium',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      {children}
    </span>
  );
};
