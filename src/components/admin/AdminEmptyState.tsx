import type { ReactNode } from 'react';
import { Button } from '@/components/ui';

// ---- Props ----

interface AdminEmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

// ---- Default Icon ----

function DefaultEmptyIcon() {
  return (
    <svg
      className="w-10 h-10 text-warm-400"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
      />
    </svg>
  );
}

// ---- Component ----

/**
 * AdminEmptyState — admin-specific empty state.
 *
 * Visually consistent with the admin panel design.
 * Used when a data table or list has no results.
 *
 * Examples:
 *   "No bookings found."
 *   "No guests found."
 *   "No properties found."
 */
export function AdminEmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: AdminEmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center gap-4 py-16 px-6',
        'bg-white rounded-2xl border divide-warm-200 shadow-card',
        className,
      ].join(' ')}
    >
      <div className="w-16 h-16 rounded-2xl bg-warm-100 flex items-center justify-center">
        {icon ?? <DefaultEmptyIcon />}
      </div>
      <div>
        <p className="font-semibold text-brand-950 text-base mb-1">{title}</p>
        {description && (
          <p className="text-sm text-warm-600 max-w-xs">{description}</p>
        )}
      </div>
      {action && (
        <Button variant="primary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
