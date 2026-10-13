import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { AdminBreadcrumb } from './AdminBreadcrumb';

// ---- Props ----

interface AdminHeaderProps {
  /** Called when the hamburger menu button is clicked (mobile) */
  onMenuOpen: () => void;
}

// ---- Component ----

export function AdminHeader({ onMenuOpen }: AdminHeaderProps) {
  const { currentAdmin } = useAdminAuth();

  const initials = currentAdmin
    ? currentAdmin.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    : '';

  return (
    <header className="sticky top-0 z-10 flex items-center gap-4 h-16 px-6 bg-white border-b divide-warm-200 shrink-0">
      {/* ---- Mobile hamburger ---- */}
      <button
        type="button"
        id="admin-menu-toggle"
        onClick={onMenuOpen}
        className="md:hidden p-2 rounded-lg text-warm-600 hover:bg-warm-100 hover:text-brand-700 transition-colors"
        aria-label="Open navigation menu"
        aria-controls="admin-sidebar"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>
      </button>

      {/* ---- Breadcrumb ---- */}
      <div className="flex-1 min-w-0">
        <AdminBreadcrumb />
      </div>

      {/* ---- Right actions ---- */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Notification bell — placeholder for future notifications feature */}
        <button
          type="button"
          className="relative p-2 rounded-lg text-warm-500 hover:bg-warm-100 hover:text-brand-700 transition-colors"
          aria-label="Notifications"
          title="Notifications (coming soon)"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
            />
          </svg>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-warm-200" aria-hidden="true" />

        {/* Admin avatar */}
        {currentAdmin && (
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-brand-900 leading-tight">
                {currentAdmin.name}
              </p>
              <p className="text-xs text-warm-500 capitalize leading-tight">
                {currentAdmin.role}
              </p>
            </div>
            {currentAdmin.avatarUrl ? (
              <img
                src={currentAdmin.avatarUrl}
                alt={currentAdmin.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-100"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center ring-2 ring-brand-100">
                <span className="text-xs font-semibold text-white">
                  {initials}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
