import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

/**
 * AdminProtectedRoute — guards all admin dashboard routes.
 *
 * If the user is not authenticated, redirects to /admin/login.
 * Passes the originally requested path in location.state.from so
 * the login page can redirect back after a successful login.
 *
 * IMPORTANT: This is a UX layer only.
 * Real authorization must be enforced by the Laravel backend.
 * A motivated attacker can bypass this redirect in the browser.
 *
 * Architecture:
 *   AdminAuthWrapper (AdminAuthProvider)
 *     ↓
 *   AdminProtectedRoute (auth guard)
 *     ↓
 *   AdminLayout (sidebar + header shell)
 *     ↓
 *   Admin page components
 */
export function AdminProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAdminAuth();
  const location = useLocation();

  // Stored token is being validated (GET /api/admin/me) — wait before deciding.
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-950">
        <div
          className="w-10 h-10 rounded-full border-4 border-brand-700 border-t-brand-400 animate-spin"
          role="status"
          aria-label="Restoring session"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <Outlet />;
}
