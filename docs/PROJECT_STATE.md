# Project State

Last Updated:
26 September 2026 (Phase 4.2)

## Current Phase

Phase 4 — Backend & Database

## Completed

- [x] React + TypeScript + Vite setup
- [x] Tailwind CSS v4 setup (@tailwindcss/vite)
- [x] react-router-dom installed and configured
- [x] @tanstack/react-query installed and configured
- [x] date-fns installed
- [x] Canonical TypeScript types (accommodation, booking, guest, payment, availability, pricing)
- [x] Admin types (AdminRole, AdminUser, AdminNavItem, AdminNavGroup)
- [x] Utility functions (currency, date, pricing)
- [x] UI primitives (Button, Badge, Card, LoadingSpinner, ErrorMessage, EmptyState)
- [x] Shared components (Header, Footer, MobileMenu)
- [x] UserLayout (sticky header + outlet + footer)
- [x] AdminLayout (dark sidebar + header + breadcrumb — Phase 3.1)
- [x] AdminAuthContext (Phase 3.2 — mock login with simulated delay, starts unauthenticated)
- [x] AdminProtectedRoute (redirects unauthenticated users to /admin/login)
- [x] AdminLoginPage (premium dark login UI with demo mode notice, password toggle, error display)
- [x] Admin components: AdminSidebar, AdminHeader, AdminBreadcrumb, AdminPageContainer
- [x] Admin components: AdminSkeleton, AdminEmptyState, AdminErrorState, StatCard
- [x] dashboardService, adminBookingService (Phase 3.3/3.4 admin data services)
- [x] useDashboard hook (Phase 3.3 — React Query wrapper with 5-min stale time)
- [x] DashboardStats (Phase 3.3 — 4-card KPI grid: check-ins, check-outs, occupancy, revenue)
- [x] OccupancyBar (Phase 3.3 — animated occupancy bar + quick snapshot stats)
- [x] DashboardBookingTable (Phase 3.3 — reusable compact booking table with status/payment badges)
- [x] TodayActivityPanel (Phase 3.3 — today's arrivals + departures side-by-side)
- [x] AdminDashboardPage (Phase 3.3 — full dashboard: KPI stats, today activity, upcoming, recent)
- [x] useAdminBookings hook (Phase 3.4 — React Query + optimistic cache mutation)
- [x] BookingStatusTabs (Phase 3.4 — status filter tabs with count badges)
- [x] BookingFilters (Phase 3.4 — search + payment + date range filters)
- [x] BookingTable (Phase 3.4 — sortable table with status/payment badges + row selection)
- [x] BookingDetailPanel (Phase 3.4 — slide-over: guest, stay, financials, status actions)
- [x] BookingsPage (Phase 3.4 — full booking management: tabs + filters + table + panel)
- [x] calendarService (Phase 3.5 — builds CalendarMonth from units + bookings, clips cross-month)
- [x] useCalendar hook (Phase 3.5 — React Query keyed by [year, month])
- [x] CalendarNav (Phase 3.5 — Prev/Today/Next month navigation)
- [x] CalendarLegend (Phase 3.5 — color swatch key)
- [x] CalendarGrid (Phase 3.5 — Gantt grid: sticky units, day headers, booking blocks)
- [x] CalendarBookingPopup (Phase 3.5 — mini popup on block click)
- [x] CalendarPage (Phase 3.5 — full calendar replacing stub)
- [x] All user route stubs (Home, Accommodations, AccommodationDetail, Booking, Confirmation, MyBooking)
- [x] NotFoundPage (404)
- [x] App.tsx with router + QueryClientProvider
- [x] Path alias @/ → src/ configured
- [x] Phase 3.1 admin route stubs (Dashboard, Bookings, Calendar, Accommodations, Units, Guests, Payments, Pricing, Promotions, Reports, Settings)

## Phase 2.1 — Frontend Foundation: ✅ COMPLETE

## Phase 2.2 — Home Page: ✅ COMPLETE

## Phase 2.3 — Accommodation Listing: ✅ COMPLETE

## Phase 2.4 — Accommodation Detail: ✅ COMPLETE

## Phase 2.5 — Availability & Date Selection: ✅ COMPLETE

## Phase 2.6 — Booking Form: ✅ COMPLETE

## Phase 2.7 — Booking Summary: ✅ COMPLETE

## Phase 2.8 — Payment: ✅ COMPLETE

## Phase 2.9 — Booking Confirmation: ✅ COMPLETE

## Phase 2.10 — My Booking: ✅ COMPLETE

## Phase 3.1 — Admin Foundation: ✅ COMPLETE

## Phase 3.2 — Authentication / Authorization UI: ✅ COMPLETE

## Phase 3.3 — Dashboard Overview: ✅ COMPLETE

## Phase 3.4 — Booking Management: ✅ COMPLETE

## Phase 3.5 — Booking Calendar: ✅ COMPLETE

## Phase 3.6 — Accommodation Management: ✅ COMPLETE
- `src/types/admin.ts`: Added `AdminAccommodationRow`, `AccommodationFilterState`, `AccommodationStatsData`
- `src/services/adminAccommodationService.ts`: Accommodation data layer with unit count/capacity aggregation, status update, and property creation
- `src/hooks/useAdminAccommodations.ts`: React Query hook with optimistic status mutation and creation
- `src/features/accommodations/AccommodationStats.tsx`: 4 summary metric cards (Total Properties, Total Units, Active Units, Portfolio Diversity)
- `src/features/accommodations/AccommodationFilters.tsx`: Search input, category pill tabs with badge counts, and status dropdown
- `src/features/accommodations/AccommodationTable.tsx`: Sortable property table with images, category badges, unit counts, IDR pricing, and status badges
- `src/features/accommodations/AccommodationDetailPanel.tsx`: Right slide-over panel with property details, amenities, associated units list, and status switcher
- `src/features/accommodations/AddAccommodationModal.tsx`: Form modal to create new properties
- `src/pages/admin/accommodations/AccommodationsAdminPage.tsx`: Full page implementation with `/admin/accommodations/:id` URL synchronization

## Phase 3.7 — Unit Management: ✅ COMPLETE
- `src/types/admin.ts`: Added `AdminUnitRow`, `UnitFilterState`, `UnitStatsData`
- `src/services/adminUnitService.ts`: Unit data service joining unit specs with parent properties and real-time active bookings for occupancy tracking, status mutations, and pricing updates
- `src/hooks/useAdminUnits.ts`: React Query hook with optimistic mutations for status, nightly rate, and new unit addition
- `src/features/units/UnitStats.tsx`: 4 KPI cards (Total Units, Live Occupancy, Operational Active Units, Average Nightly Rate)
- `src/features/units/UnitFilters.tsx`: Search input, parent property selector, category pills with count badges, operational status dropdown, and live occupancy filter
- `src/features/units/UnitTable.tsx`: Sortable data table with unit thumbnails, parent property links, max capacity, nightly IDR pricing, live occupancy tags, status badges, and actions
- `src/features/units/UnitDetailPanel.tsx`: Slide-over detail panel with parent property banner, operational status toggles, inline nightly rate editor, current reservation card with guest details, and amenities
- `src/features/units/AddUnitModal.tsx`: Accessible dialog form to create new units under existing properties
- `src/pages/admin/units/UnitsPage.tsx`: Full page implementation with `?accommodationId=...` query param filtering and `/admin/units/:id` slide-over URL synchronization

## Phase 3.8 — Guest Management: ✅ COMPLETE
- `src/types/admin.ts`: Added `AdminGuestRow`, `GuestFilterState`, `GuestStatsData`
- `src/services/adminGuestService.ts`: Guest data service joining guest directory with complete reservation history to calculate cumulative LTV, completed stays, current stay statuses, staff notes updates, and manual guest registration
- `src/hooks/useAdminGuests.ts`: React Query hook with optimistic mutations for staff notes, profile updates, and guest creation
- `src/features/guests/GuestStats.tsx`: 4 KPI cards (Total Guests, Currently In-House, Returning Guest Rate, Cumulative Guest LTV)
- `src/features/guests/GuestFilters.tsx`: Search bar, stay status tabs (All, In-House, Upcoming, Past) with count badges, and country filter dropdown
- `src/features/guests/GuestTable.tsx`: Sortable data table with initials avatars, contact & country, stay history, cumulative spend (IDR), stay status badges, and actions
- `src/features/guests/GuestDetailPanel.tsx`: Slide-over panel with guest contact, lifetime value metrics, staff internal notes with save feedback, and full booking history timeline with status badges and links to Booking Detail
- `src/features/guests/AddGuestModal.tsx`: Accessible modal dialog to register new guest profiles manually
- `src/pages/admin/guests/GuestsPage.tsx`: Full page implementation with `/admin/guests/:id` slide-over profile URL synchronization

## Phase 3.9 — Payment Management: ✅ COMPLETE
- `src/types/admin.ts`: Added `AdminPaymentRow`, `PaymentFilterState`, `PaymentStatsData`
- `src/services/adminPaymentService.ts`: Payment data service providing transaction records joined from bookings and guests, settlement metrics calculations, status updates, and manual payment recording
- `src/hooks/useAdminPayments.ts`: React Query hook with optimistic mutations and cross-cache synchronization with booking payment statuses
- `src/features/payments/PaymentStats.tsx`: 4 financial KPI cards (Collected Revenue, Pending Receivables, Total Refunds, Settlement Rate)
- `src/features/payments/PaymentFilters.tsx`: Settlement status tabs with counts (All, Paid, Pending, Unpaid, Refunded), search bar, and payment method dropdown (Bank Transfer, Credit Card, E-Wallet, Cash)
- `src/features/payments/PaymentTable.tsx`: Sortable data table with transaction ID, booking reference, billed guest, payment method badges, amount in IDR, settlement status, and actions
- `src/features/payments/PaymentDetailPanel.tsx`: Slide-over panel with transaction amount, settlement status buttons, linked booking details, guest profile link, and audit notes
- `src/features/payments/RecordPaymentModal.tsx`: Modal dialog for front desk staff to record offline cash or card payments for pending reservations
- `src/pages/admin/payments/PaymentsPage.tsx`: Full page implementation with `/admin/payments/:id` slide-over detail URL synchronization
- `src/App.tsx`: Added explicit `/admin/payments/:id` route mapping
## Phase 3.10 — Pricing & Promotion: ✅ COMPLETE
- `src/types/pricing.ts`: Pricing rules, discount types, dynamic seasonal multipliers, and promotion code canonical structures
- `src/types/admin.ts`: Extended with `UnitPricingRow`, `PricingStatsData`, `AdminPromotionRow`, `PromotionFilterState`, `PromotionStatsData`
- `src/services/adminPricingService.ts`: Unit rate matrix calculation with seasonal surge & weekend rules, inline base rate updates, and dynamic rule CRUD
- `src/services/adminPromotionService.ts`: Promo code management, discount rules calculation, voucher usage tracking, and status toggles
- `src/hooks/useAdminPricing.ts`: React Query hooks for unit rates and pricing rules
- `src/hooks/useAdminPromotions.ts`: React Query hooks with mutations for promotion toggling and creation
- `src/components/admin/pricing/`: PricingStats (4 KPI cards), UnitRateMatrixTable (base rates, calculated weekend & peak rates, inline edit), PricingRulesCard (active seasonal/surge rules with toggle), AddPricingRuleModal
- `src/components/admin/promotions/`: PromotionStats (4 campaign performance cards), PromotionFilters (status tabs, search, type dropdown), PromotionTable (voucher codes, discount types, redemption progress bar, status badges), PromotionDetailPanel (slide-over detail view), AddPromotionModal (campaign creation modal)
- `src/pages/admin/pricing/PricingPage.tsx`: Full interactive rate and rule management dashboard
- `src/pages/admin/promotions/PromotionsPage.tsx`: Campaign directory with filters, detail slide-over, and creation flows
## Phase 3.11 — Reports: ✅ COMPLETE
- `src/types/reports.ts`: Executive financial and operational reporting types (`ReportFilterState`, `ReportExecutiveSummary`, `RevenueTrendPoint`, `AccommodationPerformanceRow`, `PaymentMethodDistribution`, `BookingLeadTimeDistribution`, `RawReportRow`, `AdminReportsData`)
- `src/services/adminReportService.ts`: Report calculation engine for Gross Revenue, ADR, RevPAR, Occupancy %, room nights sold, cancellation rates, payment method distribution, booking lead-time distributions, and in-browser CSV generation & export
- `src/hooks/useAdminReports.ts`: React Query hook caching reports with query keys mapped to filter presets and properties
- `src/features/reports/` (and `src/components/admin/reports/`):
  - `ReportFilters.tsx`: Period preset selector pills, start and end date pickers, accommodation filter dropdown, and export action
  - `ReportExecutiveKPIs.tsx`: 5 executive cards (Gross Revenue with growth badge, Occupancy % with progress bar, ADR in IDR, RevPAR in IDR, Nights Sold & Reservations)
  - `RevenueTrendChart.tsx`: Responsive visual timeline chart with stacked room revenue vs service addons and interactive hover tooltips
  - `AccommodationPerformanceTable.tsx`: Multi-property performance matrix comparing units, nights sold, occupancy %, total revenue, ADR, and RevPAR
  - `OperationalBreakdownCard.tsx`: Distribution progress bars for payment methods (Bank Transfer, Credit Card, QRIS/E-Wallet, Cash) and booking lead-time windows
  - `ReportRawDataTable.tsx`: Filterable reservation transaction log with search and one-click CSV download
- `src/pages/admin/reports/ReportsPage.tsx`: Full operational and financial analytics dashboard with period filtering, sub-tab navigation, and CSV download feedback

## Phase 3.12 — Settings: ✅ COMPLETE
- `src/types/admin.ts`: Extended with `PropertySettings`, `BookingSettings`, `NotificationSettings`, `AdminStaffRow`, `SettingsTab`, `AdminSettingsData`
- `src/services/adminSettingsService.ts`: Mock settings data service with simulated save delays for all four categories and staff CRUD
- `src/hooks/useAdminSettings.ts`: React Query hooks with optimistic cache patching for all save and staff mutations
- `src/features/settings/PropertySettingsCard.tsx`: Form card for property identity, contact, timezone, check-in/out times, logo and website URL
- `src/features/settings/BookingSettingsCard.tsx`: Form card for booking rules — min/max nights, cancellation window, deposit %, tax rate, overbooking buffer, and boolean toggles
- `src/features/settings/NotificationSettingsCard.tsx`: Auto-saving icon toggle list for 6 email notification events
- `src/features/settings/StaffTable.tsx`: Staff management table with avatar initials, inline role dropdown, active status toggle, and last-login display
- `src/features/settings/AddStaffModal.tsx`: Accessible invite modal with name/email/role fields, validation, and success state
- `src/pages/admin/settings/SettingsPage.tsx`: Full 4-tab settings page (Property, Booking Rules, Notifications, Staff & Roles) with toast feedback and admin-only staff tab

## Phase 4.1 — Backend Foundation: ✅ COMPLETE
- Laravel 12.69.2 & PHP 8.2 backend skeleton in `backend/`
- Laravel Sanctum 4.3 installed and configured
- `pdo_pgsql`, `pgsql`, and `zip` extensions enabled
- Asia/Makassar timezone & environment configuration

## Phase 4.2 — PostgreSQL Database & Schema Architecture: ✅ COMPLETE
- Supabase PostgreSQL connected via AWS Sydney pooler (`aws-0-ap-southeast-2.pooler.supabase.com`)
- Database migrations implemented & executed:
  - `users`: role (`admin`, `staff`), `is_active`, `last_login_at`
  - `accommodations`: properties table with JSON amenities & images, starting price
  - `accommodation_units`: inventory units linked to property, nightly rate, capacity
  - `guests`: guest directory with contact & notes
  - `pricing_rules`: dynamic seasonal, weekend, length of stay pricing rules
  - `promotions`: discount vouchers with redemption limits and validity
  - `bookings`: reservations with snapshots, financial calculations, strict overlap composite index
  - `payments`: transaction ledger linked to bookings
  - `promotion_usages`: auditable coupon usage tracking
  - `settings`: system configuration key-value store
  - `audit_logs`: administrative audit trail
- 10 Eloquent Models created: `Accommodation`, `AccommodationUnit`, `Guest`, `Booking`, `Payment`, `PricingRule`, `Promotion`, `PromotionUsage`, `Setting`, `AuditLog`, plus updated `User`
- Database Seeders executed successfully: 6 Accommodations, 8 Units, 12 Guests, 15 Bookings, 15 Payments, 4 Pricing Rules, 3 Promotions, 3 Settings, 4 Users

## Phase 4.3 — REST API Endpoints & Controllers: ✅ COMPLETE
- `routes/api.php`: 58 total API routes registered and verified with standard REST design
- Public Endpoints:
  - `GET /api/accommodations` & `GET /api/accommodations/{id}`
  - `GET /api/availability`: Unit date-range overlap, capacity, and active status check
  - `POST /api/bookings`: Atomic booking creation with concurrency check, exclusive 11% tax, and promo calculation
  - `GET /api/bookings/{bookingReference}` & `POST /api/bookings/{bookingReference}/cancel`: Booking reference lookup and guest cancellation
  - `POST /api/promotions/validate`: Promo coupon validity against minimum spend and usage limits
- Authentication:
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`: Laravel Sanctum API token authentication
- Admin Endpoints:
  - `GET /api/admin/dashboard`: Executive KPI stats, today check-ins/outs, recent bookings
  - `GET /api/admin/calendar`: Monthly Gantt grid data (clamped dayStart and spanDays)
  - `apiResource /api/admin/accommodations`: Property CRUD with units aggregation
  - `apiResource /api/admin/units`: Inventory unit CRUD, status toggle, inline price updates
  - `apiResource /api/admin/guests`: Guest directory, stay history, cumulative LTV
  - `apiResource /api/admin/bookings`: Reservation management with search, status filters, payment status patching
  - `apiResource /api/admin/payments`: Transaction ledger, manual payment recording, settlement status updates
  - `GET /api/admin/pricing` & `apiResource /api/admin/pricing/rules`: Pricing matrix and dynamic pricing rules CRUD
  - `apiResource /api/admin/promotions`: Promotion campaigns directory, coupon status toggling
  - `GET /api/admin/reports`: Operational & financial analytics, ADR, RevPAR, revenue timeline, performance matrix
  - `GET|PUT /api/admin/settings/*`: Property, booking rules, notification preferences, staff invite & role updates

## Phase 4.4 — Business Logic Verification & Automated Tests: ✅ COMPLETE
- Concurrency and double-booking prevention verified with DB transaction and row-level locking (`lockForUpdate`)
- Authoritative pricing engine (nights × rate - promo discount + 11% tax)
- Feature test suite `backend/tests/Feature/ApiTest.php` passing 100%: 8 test suites, 52 assertions

## Phase 4.5 — Frontend Service Layer Integration: ✅ COMPLETE
- **HTTP Client & Configuration**: Installed Axios, created `src/lib/apiClient.ts` with baseURL `http://localhost:8000/api`, automatic Bearer header interceptor, and unified `ApiError` envelope handler. Created `.env.development` and `.env.example`.
- **Token Management**: Created `src/lib/tokenStorage.ts` for localStorage persistence of Sanctum API tokens (`nyh_admin_token`).
- **Real Admin Authentication**:
  - `src/contexts/AdminAuthContext.tsx`: Full Sanctum API authentication (`POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`), session restore on mount, `isInitializing` loading gate.
  - `src/components/admin/AdminProtectedRoute.tsx`: Waits for initialization before redirection.
  - `src/pages/admin/auth/AdminLoginPage.tsx`: Wired to real login API with validation error alerts.
- **Public Flow & Services**:
  - `src/services/accommodationService.ts` & `src/hooks/useAccommodations.ts`: Connects to `GET /api/accommodations`, `GET /api/availability`, and `GET /api/accommodations/{id}/booked-ranges`.
  - `src/services/bookingService.ts`: Real `POST /api/bookings`, `GET /api/bookings/{ref}`, `POST /api/bookings/{ref}/cancel`, `POST /api/promotions/validate`.
  - `src/pages/user/BookingPage.tsx`, `BookingConfirmationPage.tsx`, `MyBookingPage.tsx`, and `PaymentGateway.tsx`: Fully wired to real API with lookup by booking reference only.
- **Admin Management Services**:
  - `src/services/adminDashboardService.ts` / `dashboardService.ts`: `GET /api/admin/dashboard`.
  - `src/services/adminBookingService.ts`: `GET /api/admin/bookings`, status transitions.
  - `src/services/calendarService.ts`: `GET /api/admin/calendar` Gantt matrix.
  - `src/services/adminAccommodationService.ts`: Properties CRUD (`/api/admin/accommodations`).
  - `src/services/adminUnitService.ts`: Units CRUD, status & price mutations (`/api/admin/units`).
  - `src/services/adminGuestService.ts`: Guests directory (`/api/admin/guests`).
  - `src/services/adminPaymentService.ts`: Payment transactions & manual recording (`/api/admin/payments`).
  - `src/services/adminPricingService.ts`: Base rates & dynamic pricing rules (`/api/admin/pricing`).
  - `src/services/adminPromotionService.ts`: Promo codes CRUD & status toggles (`/api/admin/promotions`).
  - `src/services/adminReportService.ts`: Executive operational and financial reports (`/api/admin/reports`).
  - `src/services/adminSettingsService.ts`: Property, booking rules, notifications, and staff management (`/api/admin/settings`).
- **Mock Elimination & Verification**:
  - Completely removed mock data usage across all services and components.
  - Zero TypeScript compiler errors (`tsc -b && vite build` succeeds 100%).

## Current Architecture

- **Frontend**: React 19 + TypeScript + Vite + TanStack Query + Tailwind CSS v4 + Axios.
- **Backend**: Laravel 12.69 + Sanctum + PostgreSQL (Supabase pooler).
- **Authentication**: Bearer tokens via localStorage, authenticated against `/api/admin/login`.
- **Data Flow**: Component → React Query Hook → Service Layer → Axios `apiClient` → Laravel REST API → Supabase PostgreSQL.

## Directory Structure

```
src/
├── components/
│   ├── ui/          Button, Badge, Card, LoadingSpinner, ErrorMessage, EmptyState
│   ├── shared/      Header, Footer, MobileMenu
│   └── admin/       AdminSidebar, AdminHeader, AdminBreadcrumb, AdminPageContainer,
│                    AdminSkeleton, AdminEmptyState, AdminErrorState, StatCard
├── contexts/        AdminAuthContext
├── features/        (empty — feature modules added per phase)
├── hooks/           useAccommodations
├── layouts/         UserLayout, AdminLayout
├── pages/
│   ├── user/        HomePage, AccommodationsPage, AccommodationDetailPage,
│   │                BookingPage, BookingConfirmationPage, MyBookingPage
│   ├── admin/       AdminDashboardPage
│   │   ├── bookings/      BookingsPage
│   │   ├── calendar/      CalendarPage
│   │   ├── accommodations/ AccommodationsAdminPage
│   │   ├── units/         UnitsPage
│   │   ├── guests/        GuestsPage
│   │   ├── payments/      PaymentsPage
│   │   ├── pricing/       PricingPage
│   │   ├── promotions/    PromotionsPage
│   │   ├── reports/       ReportsPage
│   │   └── settings/      SettingsPage
│   └── NotFoundPage
├── features/
│   ├── dashboard/   DashboardStats, OccupancyBar, DashboardBookingTable, TodayActivityPanel
│   ├── bookings/    BookingStatusTabs, BookingFilters, BookingTable, BookingDetailPanel
│   └── calendar/    CalendarNav, CalendarLegend, CalendarGrid, CalendarBookingPopup
├── hooks/           useAccommodations, useDashboard, useAdminBookings, useCalendar
├── services/        accommodationService, dashboardService, adminBookingService, calendarService
├── types/           accommodation, booking, guest, payment, availability, pricing, admin, index
└── utils/           currency, date, pricing
```

## Important Decisions

- Use TypeScript throughout the project.
- Booking logic is centralized in src/utils/pricing.ts and src/utils/date.ts.
- Admin and user interfaces share the same canonical booking types.
- Path alias: @/ → src/
- Currency: IDR (all amounts as integers, formatted via formatIDR())
- Dates: ISO date strings (YYYY-MM-DD), timezone Asia/Makassar
- Booking overlap rule: existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn
- No any types permitted.
- Pricing logic must not live in UI components.
- Admin layout is completely separate from User layout — no shared layout components.
- Admin page components organized in feature-grouped subdirectories under pages/admin/.
- AdminAuthContext co-locates provider and hook in one file (eslint fast-refresh rule suppressed intentionally).
- Pre-existing lint errors in AccommodationFilters.tsx and Header.tsx are NOT Phase 3 issues.
```