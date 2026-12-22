import React from 'react';

export const ProgressBar = ({
  value = 0,
  max = 100,
  label,
  showPercentage = true,
  color,
  size = 'md',
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  // Determine color based on threshold if not explicitly provided
  const getColorClass = () => {
    if (color) return color;
    if (percentage >= 75) return 'bg-emerald-500 shadow-emerald-500/30';
    if (percentage >= 50) return 'bg-amber-500 shadow-amber-500/30';
    return 'bg-rose-500 shadow-rose-500/30';
  };

  const sizeClass = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1 text-xs">
          {label && <span className="font-medium text-slate-300">{label}</span>}
          {showPercentage && (
            <span className="font-semibold text-slate-200">{percentage}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-dark-800 rounded-full overflow-hidden border border-slate-700/40 ${sizeClass[size]}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out shadow-sm ${getColorClass()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
