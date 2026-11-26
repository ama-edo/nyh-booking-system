import type { BookingStatus, PaymentStatus } from '@/types';

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-brand-100 text-brand-700',
  success: 'bg-[#f0fdf4] text-[#15803d]',
  warning: 'bg-[#fffbeb] text-[#b45309]',
  danger: 'bg-danger-50 text-[#b91c1c]',
  info: 'bg-[#eff6ff] text-[#1d4ed8]',
  neutral: 'bg-[#f3f3f3] text-[#555555]',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-0.5 rounded-md',
  md: 'text-sm px-2.5 py-1 rounded-lg',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center font-medium',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}

// ---- Booking Status Badge ----

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const variantMap: Record<BookingStatus, BadgeVariant> = {
    pending: 'warning',
    confirmed: 'success',
    cancelled: 'danger',
    checked_in: 'info',
    checked_out: 'neutral',
    no_show: 'danger',
  };

  const labelMap: Record<BookingStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    checked_in: 'Checked In',
    checked_out: 'Checked Out',
    no_show: 'No Show',
  };

  return (
    <Badge variant={variantMap[status]}>
      {labelMap[status]}
    </Badge>
  );
}

// ---- Payment Status Badge ----

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const variantMap: Record<PaymentStatus, BadgeVariant> = {
    unpaid: 'danger',
    pending: 'warning',
    paid: 'success',
    partially_paid: 'warning',
    refunded: 'info',
    failed: 'danger',
  };

  const labelMap: Record<PaymentStatus, string> = {
    unpaid: 'Unpaid',
    pending: 'Pending',
    paid: 'Paid',
    partially_paid: 'Partially Paid',
    refunded: 'Refunded',
    failed: 'Failed',
  };

  return (
    <Badge variant={variantMap[status]}>
      {labelMap[status]}
    </Badge>
  );
}
