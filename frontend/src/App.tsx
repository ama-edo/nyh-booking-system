import { Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminProtectedRoute } from '@/components/admin/AdminProtectedRoute';
import { UserLayout } from '@/layouts/UserLayout';

// ---- Admin Pages ----
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminLoginPage } from '@/pages/admin/auth/AdminLoginPage';
import { BookingsPage } from '@/pages/admin/bookings/BookingsPage';
import { CalendarPage } from '@/pages/admin/calendar/CalendarPage';
import { AccommodationsAdminPage } from '@/pages/admin/accommodations/AccommodationsAdminPage';
import { UnitsPage } from '@/pages/admin/units/UnitsPage';
import { GuestsPage } from '@/pages/admin/guests/GuestsPage';
import { PaymentsPage } from '@/pages/admin/payments/PaymentsPage';
import { PricingPage } from '@/pages/admin/pricing/PricingPage';
import { PromotionsPage } from '@/pages/admin/promotions/PromotionsPage';
import { ReportsPage } from '@/pages/admin/reports/ReportsPage';
import { SettingsPage } from '@/pages/admin/settings/SettingsPage';

// ---- User Pages ----
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AccommodationDetailPage } from '@/pages/user/AccommodationDetailPage';
import { AccommodationsPage } from '@/pages/user/AccommodationsPage';
import { AccommodationUnitsPage } from '@/pages/user/AccommodationUnitsPage';
import { BookingConfirmationPage } from '@/pages/user/BookingConfirmationPage';
import { BookingPage } from '@/pages/user/BookingPage';
import { HomePage } from '@/pages/user/HomePage';
import { MyBookingPage } from '@/pages/user/MyBookingPage';

// ---- TanStack Query Client ----
// Default configuration — stale time and retry will be tuned per-query as needed.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// ---- Admin Auth Wrapper ----
// Provides AdminAuthContext to ALL /admin routes (both login and dashboard).
// This ensures login() and logout() are accessible on both sides of the guard.
function AdminAuthWrapper() {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
}

// ---- Router ----
const router = createBrowserRouter([
  // ---- User Routes ----
  {
    path: '/',
    element: <UserLayout />,
    children: [
      { index: true,                      element: <HomePage /> },
      { path: 'accommodations',           element: <AccommodationsPage /> },
      { path: 'accommodations/:id',       element: <AccommodationUnitsPage /> },
      { path: 'accommodations/:id/units/:unitId', element: <AccommodationDetailPage /> },
      { path: 'booking',                  element: <BookingPage /> },
      { path: 'booking/confirmation',     element: <BookingConfirmationPage /> },
      { path: 'my-booking',               element: <MyBookingPage /> },
    ],
  },

  // ---- Admin Routes ----
  // AdminAuthWrapper (context) → AdminProtectedRoute (guard) → AdminLayout (shell) → pages
  {
    path: '/admin',
    element: <AdminAuthWrapper />,
    children: [
      // Login — accessible without auth, but inside the context
      {
        path: 'login',
        element: <AdminLoginPage />,
        handle: { breadcrumb: 'Login' },
      },

      // Protected admin dashboard + all admin pages
      {
        element: <AdminProtectedRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              // Dashboard (index and explicit /admin/dashboard)
              { index: true,                      element: <AdminDashboardPage />,        handle: { breadcrumb: 'Dashboard' } },
              { path: 'dashboard',                element: <AdminDashboardPage />,        handle: { breadcrumb: 'Dashboard' } },

              // Operations
              { path: 'bookings',                 element: <BookingsPage />,              handle: { breadcrumb: 'Bookings' } },
              { path: 'bookings/:id',             element: <BookingsPage />,              handle: { breadcrumb: 'Booking Detail' } },
              { path: 'calendar',                 element: <CalendarPage />,              handle: { breadcrumb: 'Calendar' } },

              // Properties
              { path: 'accommodations',           element: <AccommodationsAdminPage />,   handle: { breadcrumb: 'Accommodations' } },
              { path: 'accommodations/:id',       element: <AccommodationsAdminPage />,   handle: { breadcrumb: 'Accommodation Detail' } },
              { path: 'units',                    element: <UnitsPage />,                 handle: { breadcrumb: 'Units' } },
              { path: 'units/:id',                element: <UnitsPage />,                 handle: { breadcrumb: 'Unit Detail' } },

              // People
              { path: 'guests',                   element: <GuestsPage />,                handle: { breadcrumb: 'Guests' } },
              { path: 'guests/:id',               element: <GuestsPage />,                handle: { breadcrumb: 'Guest Detail' } },

              // Finance
              { path: 'payments',                 element: <PaymentsPage />,              handle: { breadcrumb: 'Payments' } },
              { path: 'payments/:id',             element: <PaymentsPage />,              handle: { breadcrumb: 'Payment Detail' } },
              { path: 'pricing',                  element: <PricingPage />,               handle: { breadcrumb: 'Pricing' } },
              { path: 'promotions',               element: <PromotionsPage />,            handle: { breadcrumb: 'Promotions' } },

              // Analytics
              { path: 'reports',                  element: <ReportsPage />,               handle: { breadcrumb: 'Reports' } },

              // System
              { path: 'settings',                 element: <SettingsPage />,              handle: { breadcrumb: 'Settings' } },
            ],
          },
        ],
      },
    ],
  },

  // ---- 404 ----
  { path: '*', element: <NotFoundPage /> },
]);

// ---- App Root ----
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
