'use client';

import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldAlert, GraduationCap, ArrowLeft } from 'lucide-react';

export default function CollegeAdminLayout({ children }) {
  const router = useRouter();
  const { isAuthenticated, loading, initialized, role } = useSelector((state) => state.login || {});

  useEffect(() => {
    if (initialized && !loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [initialized, loading, isAuthenticated, router]);

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-10 w-10 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Verifying college admin access...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (role !== 'college_admin' && role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-950 px-4">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-xl p-8 text-center">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-amber-100 dark:bg-indigo-950/60 flex items-center justify-center text-amber-600 dark:text-indigo-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            College Admin Access Required
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            This portal is exclusively for college coordinators and organizers with an active College Contest Plan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/contests"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md hover:opacity-95 transition-opacity"
            >
              <GraduationCap className="w-4 h-4" />
              View College Plans
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

