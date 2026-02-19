import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  // CSS variable so we can use it in CSS
  variable: '--font-inter',
});

/**
 * Static metadata as fallback.
 * Dynamic metadata (from DB/CMS) will be handled at page level.
 */
export const metadata: Metadata = {
  title: {
    default: 'CommerceCore',
    // Each page can set: title: 'Products' → renders as "Products | CommerceCore"
    template: '%s | CommerceCore',
  },
  description: 'Modern e-commerce management platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
