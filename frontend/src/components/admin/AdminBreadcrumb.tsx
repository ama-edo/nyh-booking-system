import { Link, useMatches } from 'react-router-dom';

// ---- Route Handle Type ----

/**
 * Route handle shape for breadcrumb generation.
 * Define `handle: { breadcrumb: 'Label' }` on route definitions to populate.
 */
interface RouteHandle {
  breadcrumb?: string;
}

// ---- Static label map ----
// Fallback labels keyed by route path segment.
// This keeps breadcrumbs working without requiring every route to define a handle.

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  bookings: 'Bookings',
  calendar: 'Calendar',
  accommodations: 'Accommodations',
  units: 'Units',
  guests: 'Guests',
  payments: 'Payments',
  pricing: 'Pricing',
  promotions: 'Promotions',
  reports: 'Reports',
  settings: 'Settings',
  new: 'New',
  edit: 'Edit',
};

function segmentToLabel(segment: string): string {
  return SEGMENT_LABELS[segment] ?? segment;
}

// ---- Component ----

export function AdminBreadcrumb() {
  const matches = useMatches();

  // Build breadcrumb items from matched routes
  const crumbs = matches
    .filter((m) => {
      // Only include routes that have a pathname under /admin
      return m.pathname.startsWith('/admin');
    })
    .map((m) => {
      const handle = m.handle as RouteHandle | undefined;
      const label =
        handle?.breadcrumb ??
        // Derive label from the last path segment
        segmentToLabel(m.pathname.split('/').filter(Boolean).pop() ?? 'admin');

      return { to: m.pathname, label };
    });

  // De-duplicate consecutive identical paths (can occur with index routes)
  const unique = crumbs.filter(
    (crumb, i) => i === 0 || crumb.to !== crumbs[i - 1].to,
  );

  if (unique.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 flex-wrap">
        {unique.map((crumb, i) => {
          const isLast = i === unique.length - 1;
          return (
            <li key={crumb.to} className="flex items-center gap-1.5">
              {i > 0 && (
                <svg
                  className="w-3.5 h-3.5 text-warm-400 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                  />
                </svg>
              )}
              {isLast ? (
                <span
                  className="text-sm font-semibold text-brand-900"
                  aria-current="page"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.to}
                  className="text-sm text-warm-500 hover:text-brand-700 transition-colors"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
