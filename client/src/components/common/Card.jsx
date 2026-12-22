import React from 'react';

export const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glass = true,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={`rounded-xl ${
        glass
          ? 'glass-panel'
          : 'bg-dark-900 border border-slate-800'
      } ${
        hoverEffect ? 'glass-panel-hover' : ''
      } ${
        glow ? 'border-brand-blue/30 shadow-lg shadow-blue-500/5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', title, subtitle, action }) => {
  return (
    <div className={`p-5 pb-3 border-b border-slate-800/80 flex items-start justify-between gap-4 ${className}`}>
      {title ? (
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      ) : (
        children
      )}
      {action && <div>{action}</div>}
    </div>
  );
};

export const CardBody = ({ children, className = '' }) => {
  return <div className={`p-5 ${className}`}>{children}</div>;
};

export const CardFooter = ({ children, className = '' }) => {
  return (
    <div className={`p-4 px-5 border-t border-slate-800/80 bg-dark-950/40 rounded-b-xl ${className}`}>
      {children}
    </div>
  );
};
