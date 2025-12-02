'use client';

import Login from '@/components/pages/Login';

// Force dynamic rendering to prevent prerendering
export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return <Login />;
}

