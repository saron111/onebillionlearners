import type { Metadata } from 'next';
import { AuthProvider, OfflineBanner, SyncInitializer } from '@onebillionlearners/ui';

export const metadata: Metadata = {
  title: 'One Billion Learners',
  description: 'A learning platform for everyone.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <OfflineBanner />
          <SyncInitializer />
        </AuthProvider>
      </body>
    </html>
  );
}