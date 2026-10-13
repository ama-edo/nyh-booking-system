import type { ReactNode } from 'react';

// ---- Trend ----

type TrendDirection = 'up' | 'down' | 'neutral';

interface TrendProps {
  direction: TrendDirection;
  value: string;
  label?: string;
}

// ---- Props ----

interface StatCardProps {
  /** Card label / metric name */
  label: string;
  /** The primary metric value to display */
  value: string;
  /** Optional sub-label below the value */
  subLabel?: string;
  /** Optional trend indicator */
  trend?: TrendProps;
  /** Icon slot — pass an SVG icon */
  icon?: ReactNode;
  /** Icon background color class (Tailwind) — defaults to brand */
  iconBg?: string;
  /** Icon foreground color class (Tailwind) — defaults to white */
  iconColor?: string;
  className?: string;
}

// ---- Trend Icon ----

function TrendIcon({ direction }: { direction: TrendDirection }) {
  if (direction === 'up') {
    return (
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18"
        />
      </svg>
    );
  }
  if (direction === 'down') {
    return (
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3"
        />
      </svg>
    );
  }
  return (
    <svg
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14"
      />
    </svg>
  );
}

const trendColorMap: Record<TrendDirection, string> = {
  up: 'text-success-700',
  down: 'text-danger-500',
  neutral: 'text-warm-500',
};

// ---- Component ----

/**
 * StatCard — dashboard summary metric card.
 *
 * Displays a key operational metric (e.g. Total Bookings, Today's Check-ins).
 *
 * Usage:
 *   <StatCard
 *     label="Total Bookings"
 *     value="124"
 *     trend={{ direction: 'up', value: '+12%', label: 'vs last month' }}
 *     icon={<BookingIcon />}
 *   />
 */
export function StatCard({
  label,
  value,
  subLabel,
  trend,
  icon,
  iconBg = 'bg-brand-500',
  iconColor = 'text-white',
  className = '',
}: StatCardProps) {
  return (
    <div
      className={[
        'bg-white rounded-2xl border divide-warm-200 shadow-card p-5',
        'flex flex-col gap-4',
        className,
      ].join(' ')}
    >
      {/* Top row: label + icon */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-warm-600">{label}</p>
        {icon && (
          <div
            className={[
              'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
              iconBg,
              iconColor,
            ].join(' ')}
          >
            {icon}
          </div>
        )}
      </div>

      {/* Value */}
      <div>
        <p className="text-3xl font-bold text-brand-950 leading-none tracking-tight">
          {value}
        </p>
        {subLabel && (
          <p className="mt-1 text-xs text-warm-500">{subLabel}</p>
        )}
      </div>

      {/* Trend */}
      {trend && (
        <div
          className={['flex items-center gap-1.5 text-xs font-medium', trendColorMap[trend.direction]].join(' ')}
          aria-label={`Trend: ${trend.value}${trend.label ? ` ${trend.label}` : ''}`}
        >
          <TrendIcon direction={trend.direction} />
          <span>{trend.value}</span>
          {trend.label && (
            <span className="text-warm-400 font-normal">{trend.label}</span>
          )}
        </div>
      )}
    </div>
  );
}
