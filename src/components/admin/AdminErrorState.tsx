import { Button } from '@/components/ui';

// ---- Props ----

interface AdminErrorStateProps {
  title?: string;
  message?: string;
  /** Optional technical detail (dev only — should not expose raw exceptions) */
  detail?: string;
  onRetry?: () => void;
  className?: string;
}

// ---- Component ----

/**
 * AdminErrorState — admin-specific error state.
 *
 * Displayed when a data fetch or action fails.
 * Shows a human-readable error message, never raw API exceptions.
 *
 * Examples:
 *   "Failed to load bookings."
 *   "Failed to save property."
 *   "Session expired — please log in again."
 */
export function AdminErrorState({
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  detail,
  onRetry,
  className = '',
}: AdminErrorStateProps) {
  return (
    <div
      role="alert"
      className={[
        'flex flex-col items-center justify-center text-center gap-4 py-16 px-6',
        'bg-white rounded-2xl border divide-warm-200 shadow-card',
        className,
      ].join(' ')}
    >
      {/* Icon */}
      <div className="w-14 h-14 rounded-full bg-danger-50 flex items-center justify-center">
        <svg
          className="w-7 h-7 text-danger-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
          />
        </svg>
      </div>

      {/* Message */}
      <div>
        <p className="font-semibold text-brand-950 text-base mb-1">{title}</p>
        <p className="text-sm text-warm-600 max-w-xs">{message}</p>
        {/* Optional technical detail — only show in non-production builds */}
        {detail && import.meta.env.DEV && (
          <p className="mt-2 text-xs text-danger-500 font-mono max-w-sm">
            {detail}
          </p>
        )}
      </div>

      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
