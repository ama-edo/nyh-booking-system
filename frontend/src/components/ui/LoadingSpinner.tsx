interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
};

export function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  className = '',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <span
        className={[
          'rounded-full border-brand-100 border-t-brand-500 animate-spin',
          sizeClasses[size],
        ].join(' ')}
        aria-hidden="true"
      />
      {label && (
        <span className="text-sm text-warm-600">{label}</span>
      )}
    </div>
  );
}

/** Full-page loading overlay */
export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center min-h-100">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}
