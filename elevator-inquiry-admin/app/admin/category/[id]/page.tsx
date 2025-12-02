'use client';

import { useParams } from 'next/navigation';
import CategoryView from '@/components/pages/CategoryView';

// Force dynamic rendering to prevent prerendering
export const dynamic = 'force-dynamic';

export default function CategoryViewPage() {
  const params = useParams();
  return <CategoryView categoryId={params.id as string} />;
}

