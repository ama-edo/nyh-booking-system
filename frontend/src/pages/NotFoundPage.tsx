import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';

/**
 * NotFoundPage — 404
 * Shown when the user navigates to an undefined route.
 */
export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-6">
      {/* Large 404 */}
      <div
        className="text-[120px] font-bold leading-none mb-4 select-none"
        style={{
          background: 'linear-gradient(135deg, #2a8da5, #c8902a)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
        aria-hidden="true"
      >
        404
      </div>

      <h1 className="text-2xl font-bold text-brand-950 mb-3">
        Page not found
      </h1>
      <p className="text-warm-600 max-w-sm mb-8">
        Sorry, we couldn&apos;t find the page you were looking for.
        It may have been moved or doesn&apos;t exist.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link
          to="/"
          className="px-6 py-2.5 bg-brand-500 text-white text-sm font-medium rounded-xl hover:bg-brand-600 transition-colors shadow-sm"
        >
          Go to Home
        </Link>
        <Link
          to="/accommodations"
          className="px-6 py-2.5 border border-brand-500 text-brand-500 text-sm font-medium rounded-xl hover:bg-brand-50 transition-colors"
        >
          Browse Accommodations
        </Link>
      </div>
    </div>
  );
}

export function ErrorLoad() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-6">
      <div
        className="text-[120px] font-bold leading-none mb-4 select-none"
        aria-hidden="true"
      >
        <Icon icon="fluent:cloud-error-16-regular" />
      </div>

      <h1 className="text-2xl font-bold text-brand-950 mb-3">
        Failed to load
      </h1>
      <p className="text-warm-600 max-w-sm mb-8">
        Sorry, something's wrong.
      </p>
    </div>
  );
}