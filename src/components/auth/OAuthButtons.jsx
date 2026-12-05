'use client';

import React from 'react';
import { FaGithub } from 'react-icons/fa';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function OAuthButtons({ labelPrefix = 'Continue with' }) {
  const handleOAuthLogin = (provider) => {
    window.location.href = `${API_BASE}/api/auth/oauth/${provider}`;
  };

  return (
    <div className="space-y-3">
      <div className="relative flex items-center justify-center my-2">
        <div className="border-t border-gray-200 dark:border-gray-700 w-full" />
        <span className="bg-white dark:bg-gray-900 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          or
        </span>
        <div className="border-t border-gray-200 dark:border-gray-700 w-full" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthLogin('google')}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-amber-50/60 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.3 0 10.6 0 12s.6 3.7 1.6 5.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
            />
          </svg>
          <span>{labelPrefix} Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('github')}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-900 hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <FaGithub className="w-4 h-4 flex-shrink-0" />
          <span>{labelPrefix} GitHub</span>
        </button>
      </div>
    </div>
  );
}

