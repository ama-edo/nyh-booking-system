/**
 * AdminDashboardPage — Phase 3.3 Dashboard Overview.
 *
 * Sections:
 *   1. KPI stat cards — today's check-ins/outs, occupancy, monthly revenue
 *   2. Property Snapshot — occupancy bar + quick stats
 *   3. Today's Activity — check-in list + check-out list (side-by-side)
 *   4. Upcoming Check-ins — next 7 days
 *   5. Recent Bookings — last 10 bookings
 */

import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { DashboardStats } from '@/features/dashboard/DashboardStats';
import { OccupancyBar } from '@/features/dashboard/OccupancyBar';
import { TodayActivityPanel } from '@/features/dashboard/TodayActivityPanel';
import { DashboardBookingTable } from '@/features/dashboard/DashboardBookingTable';
import { useDashboard } from '@/hooks/useDashboard';

// ---- Section wrapper ----

function SectionHeader({ label }: { label: string }) {
  return (
    <h2 className="text-sm font-semibold text-brand-950 uppercase tracking-wide mb-4">
      {label}
    </h2>
  );
}

// ---- Component ----

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isError) {
    return (
      <AdminPageContainer
        title="Dashboard"
        subtitle="Welcome back. Here's an overview of today's activity."
      >
        <AdminErrorState
          title="Failed to load dashboard"
          message="An error occurred while fetching the dashboard data. Please try again."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  return (
    <AdminPageContainer
      title="Dashboard"
      subtitle="Welcome back. Here's an overview of today's activity."
    >
      {/* ---- 1. KPI Stats + Property Snapshot ---- */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5 items-start">
        <DashboardStats stats={data?.stats} isLoading={isLoading} />
        {isLoading || !data ? (
          <div className="bg-white rounded-2xl border divide-warm-200 shadow-card p-5 animate-pulse h-[168px]" />
        ) : (
          <OccupancyBar stats={data.stats} />
        )}
      </div>

      {/* ---- 2. Today's Activity ---- */}
      <TodayActivityPanel
        data={data ? { todayCheckInList: data.todayCheckInList, todayCheckOutList: data.todayCheckOutList } : undefined}
        isLoading={isLoading}
      />

      {/* ---- 3. Upcoming Check-ins (next 7 days) ---- */}
      <div>
        <SectionHeader label="Upcoming Check-ins — Next 7 Days" />
        {isLoading || !data ? (
          <TableSkeleton rows={4} cols={7} />
        ) : (
          <DashboardBookingTable
            title="Arriving Soon"
            rows={data.upcomingCheckIns}
            emptyMessage="No upcoming check-ins in the next 7 days."
          />
        )}
      </div>

      {/* ---- 4. Recent Bookings ---- */}
      <div>
        <SectionHeader label="Recent Bookings" />
        {isLoading || !data ? (
          <TableSkeleton rows={5} cols={7} />
        ) : (
          <DashboardBookingTable
            title="Last 10 Bookings"
            rows={data.recentBookings}
            emptyMessage="No recent bookings found."
          />
        )}
      </div>
    </AdminPageContainer>
  );
}
