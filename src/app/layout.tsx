import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'SIDEWAYS | Horizontal Frames Only',
  description: 'A photo-sharing platform for cinematographers who think in widescreen.',
  keywords: ['cinematography', 'photography', 'widescreen', 'horizontal', 'film', 'cinema'],
  authors: [{ name: 'SIDEWAYS' }],
  openGraph: {
    title: 'SIDEWAYS | Horizontal Frames Only',
    description: 'A photo-sharing platform for cinematographers who think in widescreen.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-noir">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
