import { Suspense } from 'react';
import type { Metadata } from 'next';
import { constructMetadata } from '@/lib/seo';
import UnsubscribeClient from './UnsubscribeClient';

export const metadata: Metadata = constructMetadata({
  title: 'Unsubscribe from Newsletter',
  description: 'Manage your CoderHaveli newsletter email subscription.',
  noIndex: true,
});

export default function UnsubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 dark:bg-gray-950">
          <div className="animate-spin h-8 w-8 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <UnsubscribeClient />
    </Suspense>
  );
}

