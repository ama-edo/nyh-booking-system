/**
 * Report types for NYH Booking System — Phase 3.11.
 *
 * Defines models for executive financial summaries, occupancy analysis,
 * revenue trends, accommodation performance matrices, payment distributions,
 * booking lead times, and raw exportable records.
 */

import type { BookingStatus, PaymentStatus } from './booking';

export type ReportPeriodPreset =
  | 'today'
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_year'
  | 'custom';

export interface ReportFilterState {
  preset: ReportPeriodPreset;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  accommodationId: string; // 'all' or specific accommodation id
}

export interface ReportExecutiveSummary {
  grossRevenue: number;
  revenueChangePct: number;
  averageDailyRate: number; // ADR = room revenue / paid room nights
  revPar: number;           // RevPAR = room revenue / total available room nights
  occupancyRate: number;    // Occupancy percentage (0 - 100)
  totalBookings: number;
  totalNightsSold: number;
  cancellationCount: number;
  cancellationRate: number; // Cancellation percentage (0 - 100)
  totalRefunds: number;
}

export interface RevenueTrendPoint {
  dateLabel: string;
  roomRevenue: number;
  extraFees: number;
  netRevenue: number;
  bookingCount: number;
}

export interface AccommodationPerformanceRow {
  id: string;
  accommodationName: string;
  totalUnits: number;
  nightsSold: number;
  occupancyRate: number;
  revenue: number;
  adr: number;
  revPar: number;
}

export interface PaymentMethodDistribution {
  method: string;
  label: string;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
}

export interface BookingLeadTimeDistribution {
  bucket: string;
  count: number;
  percentage: number;
}

export interface RawReportRow {
  id: string;
  bookingNumber: string;
  guestName: string;
  accommodationName: string;
  unitName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  createdAt: string;
}

export interface AdminReportsData {
  summary: ReportExecutiveSummary;
  revenueTrend: RevenueTrendPoint[];
  accommodationPerformance: AccommodationPerformanceRow[];
  paymentMethods: PaymentMethodDistribution[];
  leadTimes: BookingLeadTimeDistribution[];
  rawBookings: RawReportRow[];
}
