import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import StyledComponentsRegistry from './registry';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

// Force dynamic rendering to prevent prerendering issues with client components
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'پنل مدیریت - استعلام آسانسور',
  description: 'پنل مدیریت سیستم استعلام قیمت آسانسور',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={inter.className}>
        <StyledComponentsRegistry>
          <Providers>{children}</Providers>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}

