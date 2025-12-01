'use client';

import { useParams } from 'next/navigation';
import CategoryView from '@/components/pages/CategoryView';

export default function CategoryViewPage() {
  const params = useParams();
  return <CategoryView categoryId={params.id as string} />;
}

