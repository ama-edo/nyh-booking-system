import type { ReactNode } from 'react';

// ---- Props ----

interface AdminPageContainerProps {
  /** Page title — rendered as an <h1> */
  title: string;
  /** Optional subtitle / description below the title */
  subtitle?: string;
  /** Optional slot for primary action button(s) — placed at the top-right */
  actions?: ReactNode;
  /** Page body content */
  children: ReactNode;
  /** Extra classes on the outer wrapper */
  className?: string;
}

// ---- Component ----

/**
 * AdminPageContainer — consistent page wrapper for all admin pages.
 *
 * Provides:
 * - Consistent horizontal padding and max-width
 * - Page title (h1) + optional subtitle
 * - Top-right actions slot
 * - Content area
 *
 * Usage:
 *   <AdminPageContainer title="Bookings" subtitle="Manage all reservations" actions={<Button>+ New</Button>}>
 *     {children}
 *   </AdminPageContainer>
 */
export function AdminPageContainer({
  title,
  subtitle,
  actions,
  children,
  className = '',
}: AdminPageContainerProps) {
  return (
    <div className={`flex flex-col gap-6 animate-fade-in ${className}`}>
      {/* ---- Page header ---- */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-brand-950">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-warm-600">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-3 shrink-0">{actions}</div>
        )}
      </div>

      {/* ---- Page body ---- */}
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}
