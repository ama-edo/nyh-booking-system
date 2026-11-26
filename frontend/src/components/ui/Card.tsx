import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds hover shadow and slight lift effect */
  hoverable?: boolean;
  /** Removes default padding */
  noPadding?: boolean;
  /** Removes default border */
  noBorder?: boolean;
}

export function Card({
  hoverable = false,
  noPadding = false,
  noBorder = false,
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={[
        'bg-white rounded-2xl',
        noBorder ? '' : 'border divide-warm-200',
        noPadding ? '' : 'p-6',
        hoverable
          ? 'transition-all duration-200 cursor-pointer hover:shadow-card-hover hover:-translate-y-0.5'
          : 'shadow-card',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
