/**
 * Admin types for NYH Booking System.
 *
 * These types cover the Admin Dashboard authentication context and
 * navigation structure. Actual authentication is implemented in Phase 3.2.
 *
 * Roles defined in MASTER_BRIEFING.md §22 and DATA_MODEL.md.
 */

import type {
  AccommodationType,
  AccommodationStatus,
  AccommodationUnit,
  Amenity,
} from './accommodation';
import type { BookingStatus, PaymentStatus } from './booking';
import type { Guest } from './guest';
import type { PaymentMethod } from './payment';
import type { Promotion, PromotionStatus, DiscountType } from './pricing';

// ---- Admin Role ----

export type AdminRole = 'admin' | 'staff';

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  admin: 'Administrator',
  staff: 'Staff',
};

// ---- Admin User ----

/**
 * Represents the currently authenticated admin user.
 * Maps to the backend User entity with role admin|staff.
 */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  /** Avatar URL — optional, shows initials fallback if absent */
  avatarUrl?: string;
}

// ---- Admin Nav Item ----

/**
 * A single item in the admin sidebar navigation.
 * Groups allow logical separation of nav sections.
 */
export interface AdminNavItem {
  to: string;
  label: string;
  /** Heroicon SVG path string (24px outline) */
  iconPath: string;
  /** If true, NavLink uses end matching (exact path) */
  end?: boolean;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

// ---- Dashboard Types ----

/**
 * A single booking row in the admin dashboard.
 * Denormalized view — guest name is embedded to avoid joins in the UI.
 * Matches the shape a Laravel API would return from a dashboard endpoint.
 */
export interface DashboardBookingRow {
  id: string;
  bookingNumber: string;
  guestName: string;
  accommodationName: string;
  unitName: string;
  checkIn: string;   // ISO date string: YYYY-MM-DD
  checkOut: string;  // ISO date string: YYYY-MM-DD
  nights: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  grandTotal: number; // in IDR
}

/**
 * Dashboard overview data returned by the dashboard service.
 * Computed server-side (by Laravel) or from mock data during development.
 * All date comparisons are relative to "today" as determined by the backend.
 */
export interface DashboardOverview {
  stats: {
    /** Bookings created this calendar month */
    totalBookingsThisMonth: number;
    /** Confirmed bookings with checkIn === today */
    todayCheckIns: number;
    /** checked_in bookings with checkOut === today */
    todayCheckOuts: number;
    /** Confirmed bookings with checkIn in next 7 days (excluding today) */
    upcomingBookings7Days: number;
    /** Currently occupied units (checked_in) */
    occupiedUnits: number;
    /** Total active bookable units across all properties */
    totalUnits: number;
    /** occupiedUnits / totalUnits as a percentage (0–100) */
    occupancyRate: number;
    /** Sum of grandTotal for paid/partial bookings this month */
    revenueThisMonth: number;
    /** Bookings with paymentStatus === 'unpaid' or 'pending' and status !== 'cancelled' */
    pendingPaymentsCount: number;
    /** Bookings cancelled this month */
    cancelledThisMonth: number;
  };
  /** Confirmed bookings checking in today */
  todayCheckInList: DashboardBookingRow[];
  /** checked_in bookings checking out today */
  todayCheckOutList: DashboardBookingRow[];
  /** Last 10 bookings by createdAt desc */
  recentBookings: DashboardBookingRow[];
  /** Confirmed bookings checking in over the next 7 days */
  upcomingCheckIns: DashboardBookingRow[];
}

// ---- Admin Booking Row (Booking Management — Phase 3.4) ----

/**
 * Full denormalized booking row for the Booking Management table.
 * Extends DashboardBookingRow with guest contact details and financial breakdown.
 * Matches the shape a Laravel API would return from GET /api/admin/bookings.
 */
export interface AdminBookingRow extends DashboardBookingRow {
  /** Guest email address */
  guestEmail: string;
  /** Guest phone number */
  guestPhone: string;
  /** Guest country */
  guestCountry: string;
  /** Number of adults */
  adults: number;
  /** Number of children */
  children: number;
  /** Subtotal before tax/discount (IDR) */
  subtotal: number;
  /** Tax amount (IDR) */
  tax: number;
  /** Discount amount (IDR) */
  discount: number;
  /** Additional fees (IDR) */
  additionalFees: number;
  /** Optional booking notes */
  notes?: string;
}

// ---- Booking Filter State (Phase 3.4) ----

/**
 * Local filter state for the Booking Management list page.
 * All fields are optional — an empty/undefined value means "no filter applied".
 */
export interface BookingFilterState {
  /** Free-text search: matches booking number or guest name (case-insensitive) */
  search: string;
  /** Filter by booking status — empty string means "All" */
  status: BookingStatus | '';
  /** Filter by payment status — empty string means "All" */
  paymentStatus: PaymentStatus | '';
  /** Check-in date from (ISO date string YYYY-MM-DD) */
  dateFrom: string;
  /** Check-in date to (ISO date string YYYY-MM-DD) */
  dateTo: string;
}

// ---- Calendar Types (Phase 3.5) ----

/**
 * A single row in the booking calendar grid.
 * Represents one bookable unit with its parent property info embedded.
 */
export interface CalendarUnit {
  unitId: string;
  unitName: string;
  accommodationId: string;
  accommodationName: string;
  /** Used to group rows and apply type-specific color accents */
  type: AccommodationType;
}

/**
 * A booking block positioned within the calendar grid.
 * `dayStart` is 1-indexed (1 = first day of the month).
 * `spanDays` is the number of day columns the block occupies (clamped to month boundaries).
 *
 * A block is shown for all statuses EXCEPT 'cancelled' and 'no_show'
 * which are rendered with a distinct muted/strikethrough style.
 */
export interface CalendarBookingBlock {
  bookingId: string;
  bookingNumber: string;
  guestName: string;
  unitId: string;
  checkIn: string;   // ISO date string: YYYY-MM-DD (original, not clamped)
  checkOut: string;  // ISO date string: YYYY-MM-DD (original, not clamped)
  nights: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  grandTotal: number;
  /** 1-indexed day within the displayed month where the block starts (clamped to 1) */
  dayStart: number;
  /** Number of day columns the block spans within the displayed month */
  spanDays: number;
}

/**
 * Full data shape for a calendar month view.
 * Returned by calendarService.fetchCalendarMonth().
 */
export interface CalendarMonth {
  year: number;
  month: number;           // 1–12
  daysInMonth: number;     // 28–31
  /** Day-of-month number for today (0 if today is not in this month) */
  todayDay: number;
  /** Calendar rows, sorted: private_room → villa → dormitory, then by property name */
  units: CalendarUnit[];
  /** All booking blocks for this month, indexed by unitId */
  blocks: Record<string, CalendarBookingBlock[]>;
}

// ---- Accommodation Admin Types (Phase 3.6) ----

/**
 * Full denormalized row for the Accommodation Management table and detail panel.
 * Represents a property with aggregated unit metrics.
 */
export interface AdminAccommodationRow {
  id: string;
  name: string;
  description: string;
  type: AccommodationType;
  location: string;
  address?: string;
  images: string[];
  amenities: Amenity[];
  startingPrice: number;
  status: AccommodationStatus;
  /** Total count of units under this property */
  unitCount: number;
  /** Count of units with status === 'active' */
  activeUnitCount: number;
  /** Sum of max capacity across all units */
  totalCapacity: number;
  /** List of units belonging to this property */
  units: AccommodationUnit[];
}

/**
 * Filter state for Accommodation Management list page.
 */
export interface AccommodationFilterState {
  search: string;
  type: AccommodationType | '';
  status: AccommodationStatus | '';
}

/**
 * Aggregated metrics for Accommodation Management stats cards.
 */
export interface AccommodationStatsData {
  totalProperties: number;
  totalUnits: number;
  activeUnits: number;
  typeCounts: Record<AccommodationType, number>;
}

// ---- Unit Admin Types (Phase 3.7) ----

/**
 * Denormalized unit row for the Unit Management table and detail panel.
 * Combines AccommodationUnit with parent property context and real-time occupancy.
 */
export interface AdminUnitRow extends AccommodationUnit {
  /** Name of the parent accommodation property */
  accommodationName: string;
  /** Location of the parent accommodation property (e.g. Ubud, Bali) */
  accommodationLocation: string;
  /** Whether the unit is currently occupied by a guest today */
  isOccupied: boolean;
  /** Current active booking details if occupied */
  currentBooking?: {
    bookingId: string;
    bookingNumber: string;
    guestName: string;
    checkIn: string;
    checkOut: string;
  };
}

/**
 * Filter state for Unit Management list page.
 */
export interface UnitFilterState {
  search: string;
  accommodationId: string;
  type: AccommodationType | '';
  status: AccommodationStatus | '';
  occupancy: 'all' | 'occupied' | 'vacant';
}

/**
 * Aggregated metrics for Unit Management stats cards.
 */
export interface UnitStatsData {
  totalUnits: number;
  activeUnits: number;
  occupiedUnits: number;
  maintenanceUnits: number;
  averagePricePerNight: number;
  occupancyRate: number;
}

// ---- Guest Admin Types (Phase 3.8) ----

/**
 * Denormalized guest row for the Guest Management table and profile panel.
 * Combines canonical Guest record with aggregated booking history and lifetime spend.
 */
export interface AdminGuestRow extends Guest {
  /** Total count of bookings ever made by this guest */
  totalBookings: number;
  /** Count of completed or checked_in bookings */
  completedBookings: number;
  /** Cumulative money spent by this guest across paid/confirmed bookings in IDR */
  totalSpent: number;
  /** Date of their most recent booking check-in */
  lastBookingDate?: string;
  /** Current active stay status */
  currentStayStatus: 'in_house' | 'upcoming' | 'past' | 'none';
  /** Full list of bookings associated with this guest */
  bookings: AdminBookingRow[];
}

/**
 * Filter state for Guest Management list page.
 */
export interface GuestFilterState {
  search: string;
  country: string;
  stayStatus: 'all' | 'in_house' | 'upcoming' | 'past';
}

/**
 * Aggregated metrics for Guest Management overview cards.
 */
export interface GuestStatsData {
  totalGuests: number;
  inHouseGuests: number;
  returningGuests: number;
  totalGuestRevenue: number;
}

// ---- Payment Admin Types (Phase 3.9) ----

/**
 * Denormalized payment row for the Payment Management table and detail panel.
 * Represents a financial transaction linked to a reservation.
 */
export interface AdminPaymentRow {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  accommodationName: string;
  unitName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  notes?: string;
}

/**
 * Filter state for Payment Management list page.
 */
export interface PaymentFilterState {
  search: string;
  status: PaymentStatus | '';
  method: PaymentMethod | '';
}

/**
 * Aggregated metrics for Payment Management overview cards.
 */
export interface PaymentStatsData {
  totalCollected: number;
  pendingAmount: number;
  refundedAmount: number;
  successRate: number;
}

// ---- Pricing Admin Types (Phase 3.10) ----

export interface UnitPricingRow {
  unitId: string;
  unitName: string;
  accommodationId: string;
  accommodationName: string;
  type: AccommodationType;
  baseRate: number;
  weekendRate: number;
  peakRate: number;
  effectiveRateToday: number;
}

export interface PricingStatsData {
  averageBaseRate: number;
  activeRulesCount: number;
  highestUnitRate: number;
  lowestUnitRate: number;
}

// ---- Promotion Admin Types (Phase 3.10) ----

export interface AdminPromotionRow extends Promotion {
  totalDiscountGiven: number;
}

export interface PromotionFilterState {
  search: string;
  status: PromotionStatus | '';
  discountType: DiscountType | '';
}

export interface PromotionStatsData {
  activePromos: number;
  totalRedemptions: number;
  totalDiscountValue: number;
  topPromoCode: string;
}

// ---- Settings Admin Types (Phase 3.12) ----

/**
 * Property identity and operational settings.
 * Maps to the system-level configuration stored in the database.
 */
export interface PropertySettings {
  propertyName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  city: string;
  country: string;
  timezone: string;
  /** Default check-in time — 24h format HH:MM */
  checkInTime: string;
  /** Default check-out time — 24h format HH:MM */
  checkOutTime: string;
  /** Optional URL to hosted logo asset */
  logoUrl: string;
  /** Optional website URL */
  websiteUrl: string;
}

/**
 * Booking rule configuration applied globally across all units.
 */
export interface BookingSettings {
  /** Minimum nights allowed per booking */
  minNights: number;
  /** Maximum nights allowed per booking */
  maxNights: number;
  /** Days before check-in guests can cancel without penalty */
  cancellationWindowDays: number;
  /** Deposit percentage required at booking (0–100) */
  depositPercent: number;
  /** Tax rate applied on subtotal (0–100) */
  taxRatePercent: number;
  /** Extra buffer units held in reserve to prevent overbooking */
  overbookingBuffer: number;
  /** Whether bookings can be made on the same day as check-in */
  allowSameDayBooking: boolean;
  /** Whether guests must provide ID verification before check-in */
  requireIdVerification: boolean;
}

/**
 * Email / push notification toggle preferences for staff.
 */
export interface NotificationSettings {
  /** Notify on new booking created */
  newBooking: boolean;
  /** Notify on booking cancellation */
  cancellation: boolean;
  /** Notify on payment received */
  paymentReceived: boolean;
  /** Send check-in reminder email 24h before arrival */
  checkInReminder: boolean;
  /** Notify when a unit drops below the overbooking buffer */
  lowAvailability: boolean;
  /** Daily operational summary email */
  dailySummary: boolean;
}

/**
 * Staff user row for Staff & Roles management table.
 */
export interface AdminStaffRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  /** Whether the account is active and can log in */
  isActive: boolean;
  /** ISO datetime string of last successful login, or null if never */
  lastLoginAt: string | null;
  /** ISO date string when the account was created */
  createdAt: string;
}

/** Active tab in the Settings page */
export type SettingsTab = 'property' | 'booking' | 'notifications' | 'staff';

/** Full settings payload returned by the settings service */
export interface AdminSettingsData {
  property: PropertySettings;
  booking: BookingSettings;
  notifications: NotificationSettings;
  staff: AdminStaffRow[];
}

