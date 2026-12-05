'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { checkAuth } from '@/store/slice/authSlice';

function OAuthCallbackInner() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const oauthError = searchParams.get('oauth_error');
    if (oauthError) {
      setErrorMsg(oauthError);
      return;
    }

    const completeLogin = async () => {
      try {
        const res = await (dispatch as any)(checkAuth()).unwrap();
        if (res?.user?.role === 'admin') {
          router.replace('/admin');
        } else {
          router.replace('/');
        }
      } catch (err: any) {
        setErrorMsg(typeof err === 'string' ? err : 'Could not complete OAuth sign-in. Please try again.');
      }
    };

    completeLogin();
  }, [dispatch, router, searchParams]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 text-center space-y-4 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">OAuth Sign-In Failed</h1>
          <p className="text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 dark:from-indigo-600 dark:to-indigo-700"
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-200 gap-4">
      <div className="animate-spin h-10 w-10 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
      <p className="text-sm font-semibold">Completing sign-in...</p>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
          <div className="animate-spin h-10 w-10 border-4 border-amber-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <OAuthCallbackInner />
    </Suspense>
  );
}

