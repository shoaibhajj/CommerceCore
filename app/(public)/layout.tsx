import Footer from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';

/**
 * Route Groups: The (public) folder name with parens means it's a "group"
 * that affects layout but NOT the URL.
 *
 * /app/(public)/page.tsx      → URL: /
 * /app/(public)/products/...  → URL: /products/...
 * /app/(admin)/dashboard/...  → URL: /dashboard/...
 *
 * This lets us have completely different layouts for public vs admin
 * without affecting the actual URLs.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
