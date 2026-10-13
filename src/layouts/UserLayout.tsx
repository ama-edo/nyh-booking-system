import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';

/**
 * UserLayout — wraps all public-facing user pages.
 *
 * Structure:
 *   Header (sticky)
 *   <Outlet /> (page content, grows to fill space)
 *   Footer
 */
export function UserLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-warm-50">
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* Restore scroll position on navigation */}
      <ScrollRestoration />
    </div>
  );
}
