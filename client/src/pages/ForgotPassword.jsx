import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../services/authService';
import { Card, CardBody } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { Mail, ArrowLeft, KeyRound, ExternalLink, CheckCircle } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devResetLink, setDevResetLink] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your email address.');
      return;
    }

    setIsLoading(true);
    setError('');
    setMessage('');
    setDevResetLink('');

  try {
      const res = await requestPasswordReset(email);
      setMessage(res.message || 'Password reset link generated.');
      if (res.devResetLink) {
        setDevResetLink(res.devResetLink);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to request password reset. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card glass glow className="border-slate-800">
      <CardBody className="p-8">
        <div className="mb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-dark-850 border border-slate-700 flex items-center justify-center mx-auto mb-3 text-brand-blue">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Reset Password
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Enter your email to receive password reset instructions
          </p>
        </div>

        {error && (
          <ErrorAlert
            message={error}
            onDismiss={() => setError('')}
            className="mb-5"
          />
        )}

        {message && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs mb-5 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              {message}
            </div>

            {devResetLink && (
              <div className="p-3 bg-dark-900 rounded-lg border border-emerald-800/40 text-[11px] text-slate-300 space-y-1 mt-2">
                <div className="font-semibold text-emerald-400 flex items-center gap-1">
                  <span>Development Mode Reset Link:</span>
                </div>
                <p className="text-slate-400">
                  Click the link below to set your new password directly:
                </p>
                <a
                  href={devResetLink}
                  className="text-brand-blue hover:underline break-all font-mono inline-flex items-center gap-1 mt-1"
                >
                  {devResetLink} <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Account Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-dark-900 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-colors"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            Generate Reset Link
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>
      </CardBody>
    </Card>
  );
};
