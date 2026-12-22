import React from 'react';

export const Footer = () => {
  return (
    <footer className="py-6 px-4 border-t border-slate-850 bg-dark-950 text-center text-xs text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>
          © {new Date().getFullYear()} AI Interview Coach & Career Guide. All rights reserved.
        </p>
        <p className="flex items-center gap-1.5 text-slate-400">
          Built with MERN Stack & Google Gemini AI
        </p>
      </div>
    </footer>
  );
};
