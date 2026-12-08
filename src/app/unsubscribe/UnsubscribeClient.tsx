'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import axiosInstance from '@/components/helper/axiosInstance';
import {
  MailX,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';

export default function UnsubscribeClient() {
  const searchParams = useSearchParams();
  const loggedInEmail = useSelector(
    (state: { login?: { user?: { email?: string }; email?: string } }) =>
      state.login?.user?.email || state.login?.email || ''
  );

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resubscribing, setResubscribing] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    unsubscribed?: boolean;
  } | null>(null);

  useEffect(() => {
    const queryEmail = searchParams?.get('email') || '';
    if (queryEmail) {
      setEmail(queryEmail);
    } else if (loggedInEmail && !email) {
      setEmail(loggedInEmail);
    }
  }, [searchParams, loggedInEmail, email]);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Please enter your email address.' });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await axiosInstance.post('/api/newsletter/unsubscribe-by-email', {
        email: trimmed,
      });
      setStatus({
        type: 'success',
        message: res.data?.message || 'You have been unsubscribed from the CoderHaveli newsletter.',
        unsubscribed: true,
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to unsubscribe. Please check your email and try again.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResubscribe = async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    setResubscribing(true);
    try {
      const res = await axiosInstance.post('/api/newsletter/subscribe-by-email', {
        email: trimmed,
      });
      setStatus({
        type: 'success',
        message: res.data?.message || 'Welcome back! You have been resubscribed.',
        unsubscribed: false,
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to resubscribe. Please try again.';
      setStatus({ type: 'error', message: msg });
    } finally {
      setResubscribing(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 dark:bg-gray-950 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-indigo-950/70 flex items-center justify-center text-amber-600 dark:text-indigo-400 mb-4">
            <MailX className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Unsubscribe from Newsletter
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Enter your email address below to stop receiving CoderHaveli daily digest and system design emails.
          </p>
        </div>

        {status && (
          <div
            className={`mb-5 flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
              status.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        {status?.type === 'success' && status.unsubscribed ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleResubscribe}
              disabled={resubscribing}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${resubscribing ? 'animate-spin' : ''}`} />
              {resubscribing ? 'Resubscribing...' : 'Unsubscribed by mistake? Resubscribe'}
            </button>
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md hover:opacity-95 transition-opacity"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to CoderHaveli
            </Link>
          </div>
        ) : (
          <form onSubmit={handleUnsubscribe} className="space-y-4">
            <div>
              <label
                htmlFor="unsubscribe-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="unsubscribe-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity"
            >
              {submitting ? 'Unsubscribing...' : 'Unsubscribe'}
            </button>

            <div className="text-center pt-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Home
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

