import type { Metadata } from 'next';
import { constructMetadata } from '@/lib/seo';
import CollegeAdminLayout from '@/layouts/CollegeAdminLayout';
import CollegeAdminClient from '@/components/college-admin/CollegeAdminClient';

export const metadata: Metadata = constructMetadata({
  title: 'College Contest Admin Portal',
  noIndex: true,
});

export default function CollegeAdminPage() {
  return (
    <CollegeAdminLayout>
      <CollegeAdminClient />
    </CollegeAdminLayout>
  );
}

