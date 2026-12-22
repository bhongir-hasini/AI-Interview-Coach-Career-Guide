import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { BrainCircuit, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-dark-850 border border-slate-700 flex items-center justify-center text-brand-blue mb-4 shadow-xl">
        <BrainCircuit className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-white mb-2">404</h1>
      <h2 className="text-lg font-semibold text-slate-200 mb-2">Page Not Found</h2>
      <p className="text-xs text-slate-400 max-w-sm mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/dashboard">
        <Button variant="primary" icon={Home}>
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
};
