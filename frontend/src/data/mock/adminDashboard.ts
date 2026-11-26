/**
 * Mock data for the Admin Dashboard — Phase 3.3.
 *
 * Provides a realistic set of bookings and guests for dashboard development.
 * Dates are anchored to 2026-09-15 (current date during Phase 3 development).
 *
 * When the Laravel backend is connected, the dashboard service will call
 * GET /api/admin/dashboard instead of using this data.
 *
 * Data shape matches the canonical Booking and Guest types from src/types/.
 */

import type { Booking } from '@/types/booking';
import type { Guest } from '@/types/guest';

// ---- Mock Guests ----

export const MOCK_GUESTS: Guest[] = [
  { id: 'guest-001', fullName: 'Sari Dewi',         email: 'sari.dewi@email.com',       phone: '+62 812-1234-5678', country: 'Indonesia', createdAt: '2026-08-01T08:00:00+08:00', updatedAt: '2026-08-01T08:00:00+08:00' },
  { id: 'guest-002', fullName: 'James Thornton',    email: 'james.t@example.com',        phone: '+44 7700 900123',   country: 'United Kingdom', createdAt: '2026-08-10T09:00:00+08:00', updatedAt: '2026-08-10T09:00:00+08:00' },
  { id: 'guest-003', fullName: 'Yuki Tanaka',       email: 'yuki.tanaka@mail.jp',        phone: '+81 90-1234-5678', country: 'Japan', createdAt: '2026-08-15T10:00:00+08:00', updatedAt: '2026-08-15T10:00:00+08:00' },
  { id: 'guest-004', fullName: 'Maria Santos',      email: 'maria.s@gmail.com',          phone: '+63 917-123-4567', country: 'Philippines', createdAt: '2026-08-20T11:00:00+08:00', updatedAt: '2026-08-20T11:00:00+08:00' },
  { id: 'guest-005', fullName: 'Lucas Müller',      email: 'lucas.mueller@gmail.de',     phone: '+49 151 12345678', country: 'Germany', createdAt: '2026-08-22T12:00:00+08:00', updatedAt: '2026-08-22T12:00:00+08:00' },
  { id: 'guest-006', fullName: 'Priya Sharma',      email: 'priya.sharma@yahoo.in',      phone: '+91 98765 43210',  country: 'India', createdAt: '2026-08-25T08:30:00+08:00', updatedAt: '2026-08-25T08:30:00+08:00' },
  { id: 'guest-007', fullName: 'Chen Wei',          email: 'chenwei@163.com',            phone: '+86 138 1234 5678',country: 'China', createdAt: '2026-09-01T09:00:00+08:00', updatedAt: '2026-09-01T09:00:00+08:00' },
  { id: 'guest-008', fullName: 'Sofia Andersen',    email: 'sofia.a@outlook.com',        phone: '+45 12 34 56 78',  country: 'Denmark', createdAt: '2026-09-02T10:00:00+08:00', updatedAt: '2026-09-02T10:00:00+08:00' },
  { id: 'guest-009', fullName: 'Budi Santoso',      email: 'budi.santoso@gmail.com',     phone: '+62 821-9876-5432',country: 'Indonesia', createdAt: '2026-09-05T08:00:00+08:00', updatedAt: '2026-09-05T08:00:00+08:00' },
  { id: 'guest-010', fullName: 'Aiko Yamamoto',     email: 'aiko.y@docomo.ne.jp',        phone: '+81 80-8765-4321', country: 'Japan', createdAt: '2026-09-06T09:00:00+08:00', updatedAt: '2026-09-06T09:00:00+08:00' },
  { id: 'guest-011', fullName: 'David Osei',        email: 'david.osei@gmail.com',       phone: '+233 20 123 4567', country: 'Ghana', createdAt: '2026-09-08T10:00:00+08:00', updatedAt: '2026-09-08T10:00:00+08:00' },
  { id: 'guest-012', fullName: 'Nadia Kowalski',    email: 'nadia.k@wp.pl',              phone: '+48 600 123 456',  country: 'Poland', createdAt: '2026-09-10T11:00:00+08:00', updatedAt: '2026-09-10T11:00:00+08:00' },
];

// ---- Mock Bookings ----
// All anchored around 2026-09-15 (today during Phase 3 development).
// Covers: today check-ins, today check-outs, currently occupied, upcoming, cancelled, completed.

export const MOCK_ADMIN_BOOKINGS: Booking[] = [
  // ---- Currently Checked In (will check out today 2026-09-15) ----
  {
    id: 'bk-001',
    bookingNumber: 'NYH-2609-001',
    guestId: 'guest-001',
    unitId: 'unit-001-a',
    accommodationName: 'Bamboo Garden Studio',
    unitName: 'Garden Studio — King',
    checkIn: '2026-09-12',
    checkOut: '2026-09-15',
    nights: 3,
    adults: 2, children: 0,
    status: 'checked_in',
    paymentStatus: 'paid',
    subtotal: 1350000, tax: 135000, discount: 0, additionalFees: 0, grandTotal: 1485000,
    createdAt: '2026-09-10T10:00:00+08:00', updatedAt: '2026-09-12T14:00:00+08:00',
  },
  {
    id: 'bk-002',
    bookingNumber: 'NYH-2609-002',
    guestId: 'guest-003',
    unitId: 'unit-003-a',
    accommodationName: 'Purnama Private Villa',
    unitName: 'Purnama Villa — 2 Bedroom',
    checkIn: '2026-09-10',
    checkOut: '2026-09-15',
    nights: 5,
    adults: 3, children: 1,
    status: 'checked_in',
    paymentStatus: 'paid',
    subtotal: 12500000, tax: 1250000, discount: 500000, additionalFees: 0, grandTotal: 13250000,
    createdAt: '2026-09-05T09:00:00+08:00', updatedAt: '2026-09-10T14:00:00+08:00',
  },

  // ---- Checking In Today (2026-09-15) ----
  {
    id: 'bk-003',
    bookingNumber: 'NYH-2609-003',
    guestId: 'guest-002',
    unitId: 'unit-004-a',
    accommodationName: 'Seminyak Beach Villa',
    unitName: 'Beach Villa — 3 Bedroom',
    checkIn: '2026-09-15',
    checkOut: '2026-09-20',
    nights: 5,
    adults: 4, children: 2,
    status: 'confirmed',
    paymentStatus: 'paid',
    subtotal: 16000000, tax: 1600000, discount: 0, additionalFees: 0, grandTotal: 17600000,
    createdAt: '2026-09-08T11:00:00+08:00', updatedAt: '2026-09-08T11:00:00+08:00',
  },
  {
    id: 'bk-004',
    bookingNumber: 'NYH-2609-004',
    guestId: 'guest-007',
    unitId: 'unit-005-a',
    accommodationName: 'Canggu Social Hostel',
    unitName: 'Mixed Dorm — 8 Bed',
    checkIn: '2026-09-15',
    checkOut: '2026-09-22',
    nights: 7,
    adults: 1, children: 0,
    status: 'confirmed',
    paymentStatus: 'paid',
    subtotal: 840000, tax: 84000, discount: 0, additionalFees: 0, grandTotal: 924000,
    createdAt: '2026-09-09T14:00:00+08:00', updatedAt: '2026-09-09T14:00:00+08:00',
  },

  // ---- Currently Occupied (mid-stay) ----
  {
    id: 'bk-005',
    bookingNumber: 'NYH-2609-005',
    guestId: 'guest-004',
    unitId: 'unit-002-a',
    accommodationName: 'Rice Field View Room',
    unitName: 'Terrace Room',
    checkIn: '2026-09-13',
    checkOut: '2026-09-18',
    nights: 5,
    adults: 2, children: 0,
    status: 'checked_in',
    paymentStatus: 'paid',
    subtotal: 1900000, tax: 190000, discount: 0, additionalFees: 0, grandTotal: 2090000,
    createdAt: '2026-09-07T15:00:00+08:00', updatedAt: '2026-09-13T14:00:00+08:00',
  },
  {
    id: 'bk-006',
    bookingNumber: 'NYH-2609-006',
    guestId: 'guest-006',
    unitId: 'unit-006-a',
    accommodationName: 'Ubud Student Lodge',
    unitName: 'Student Dorm — 4 Bed',
    checkIn: '2026-09-01',
    checkOut: '2026-09-30',
    nights: 29,
    adults: 1, children: 0,
    status: 'checked_in',
    paymentStatus: 'paid',
    subtotal: 2755000, tax: 0, discount: 0, additionalFees: 0, grandTotal: 2755000,
    createdAt: '2026-08-25T10:00:00+08:00', updatedAt: '2026-09-01T14:00:00+08:00',
  },

  // ---- Upcoming Bookings (next 7 days) ----
  {
    id: 'bk-007',
    bookingNumber: 'NYH-2609-007',
    guestId: 'guest-005',
    unitId: 'unit-001-b',
    accommodationName: 'Bamboo Garden Studio',
    unitName: 'Garden Studio — Twin',
    checkIn: '2026-09-17',
    checkOut: '2026-09-21',
    nights: 4,
    adults: 2, children: 0,
    status: 'confirmed',
    paymentStatus: 'paid',
    subtotal: 1680000, tax: 168000, discount: 0, additionalFees: 0, grandTotal: 1848000,
    createdAt: '2026-09-11T09:00:00+08:00', updatedAt: '2026-09-11T09:00:00+08:00',
  },
  {
    id: 'bk-008',
    bookingNumber: 'NYH-2609-008',
    guestId: 'guest-008',
    unitId: 'unit-003-a',
    accommodationName: 'Purnama Private Villa',
    unitName: 'Purnama Villa — 2 Bedroom',
    checkIn: '2026-09-18',
    checkOut: '2026-09-24',
    nights: 6,
    adults: 2, children: 0,
    status: 'confirmed',
    paymentStatus: 'paid',
    subtotal: 15000000, tax: 1500000, discount: 750000, additionalFees: 0, grandTotal: 15750000,
    createdAt: '2026-09-12T11:00:00+08:00', updatedAt: '2026-09-12T11:00:00+08:00',
  },
  {
    id: 'bk-009',
    bookingNumber: 'NYH-2609-009',
    guestId: 'guest-010',
    unitId: 'unit-005-b',
    accommodationName: 'Canggu Social Hostel',
    unitName: 'Female Dorm — 6 Bed',
    checkIn: '2026-09-19',
    checkOut: '2026-09-26',
    nights: 7,
    adults: 1, children: 0,
    status: 'confirmed',
    paymentStatus: 'pending',
    subtotal: 910000, tax: 91000, discount: 0, additionalFees: 0, grandTotal: 1001000,
    createdAt: '2026-09-13T10:00:00+08:00', updatedAt: '2026-09-13T10:00:00+08:00',
  },
  {
    id: 'bk-010',
    bookingNumber: 'NYH-2609-010',
    guestId: 'guest-011',
    unitId: 'unit-004-a',
    accommodationName: 'Seminyak Beach Villa',
    unitName: 'Beach Villa — 3 Bedroom',
    checkIn: '2026-09-21',
    checkOut: '2026-09-28',
    nights: 7,
    adults: 4, children: 0,
    status: 'confirmed',
    paymentStatus: 'unpaid',
    subtotal: 22400000, tax: 2240000, discount: 0, additionalFees: 0, grandTotal: 24640000,
    createdAt: '2026-09-14T13:00:00+08:00', updatedAt: '2026-09-14T13:00:00+08:00',
  },

  // ---- Pending (recent, this month) ----
  {
    id: 'bk-011',
    bookingNumber: 'NYH-2609-011',
    guestId: 'guest-012',
    unitId: 'unit-001-a',
    accommodationName: 'Bamboo Garden Studio',
    unitName: 'Garden Studio — King',
    checkIn: '2026-09-25',
    checkOut: '2026-09-29',
    nights: 4,
    adults: 2, children: 0,
    status: 'pending',
    paymentStatus: 'unpaid',
    subtotal: 1800000, tax: 180000, discount: 0, additionalFees: 0, grandTotal: 1980000,
    createdAt: '2026-09-14T16:00:00+08:00', updatedAt: '2026-09-14T16:00:00+08:00',
  },
  {
    id: 'bk-012',
    bookingNumber: 'NYH-2609-012',
    guestId: 'guest-009',
    unitId: 'unit-002-a',
    accommodationName: 'Rice Field View Room',
    unitName: 'Terrace Room',
    checkIn: '2026-09-28',
    checkOut: '2026-10-03',
    nights: 5,
    adults: 2, children: 1,
    status: 'pending',
    paymentStatus: 'pending',
    subtotal: 1900000, tax: 190000, discount: 0, additionalFees: 0, grandTotal: 2090000,
    createdAt: '2026-09-15T08:30:00+08:00', updatedAt: '2026-09-15T08:30:00+08:00',
  },

  // ---- Cancelled (this month) ----
  {
    id: 'bk-013',
    bookingNumber: 'NYH-2609-013',
    guestId: 'guest-005',
    unitId: 'unit-003-a',
    accommodationName: 'Purnama Private Villa',
    unitName: 'Purnama Villa — 2 Bedroom',
    checkIn: '2026-09-20',
    checkOut: '2026-09-25',
    nights: 5,
    adults: 2, children: 0,
    status: 'cancelled',
    paymentStatus: 'refunded',
    subtotal: 12500000, tax: 1250000, discount: 0, additionalFees: 0, grandTotal: 13750000,
    createdAt: '2026-09-03T10:00:00+08:00', updatedAt: '2026-09-08T09:00:00+08:00',
  },
  {
    id: 'bk-014',
    bookingNumber: 'NYH-2609-014',
    guestId: 'guest-002',
    unitId: 'unit-001-b',
    accommodationName: 'Bamboo Garden Studio',
    unitName: 'Garden Studio — Twin',
    checkIn: '2026-09-10',
    checkOut: '2026-09-14',
    nights: 4,
    adults: 1, children: 0,
    status: 'cancelled',
    paymentStatus: 'refunded',
    subtotal: 1680000, tax: 168000, discount: 0, additionalFees: 0, grandTotal: 1848000,
    createdAt: '2026-09-01T10:00:00+08:00', updatedAt: '2026-09-05T11:00:00+08:00',
  },

  // ---- Completed (previous month) ----
  {
    id: 'bk-015',
    bookingNumber: 'NYH-2608-015',
    guestId: 'guest-001',
    unitId: 'unit-004-a',
    accommodationName: 'Seminyak Beach Villa',
    unitName: 'Beach Villa — 3 Bedroom',
    checkIn: '2026-08-20',
    checkOut: '2026-08-27',
    nights: 7,
    adults: 4, children: 1,
    status: 'checked_out',
    paymentStatus: 'paid',
    subtotal: 22400000, tax: 2240000, discount: 1120000, additionalFees: 0, grandTotal: 23520000,
    createdAt: '2026-08-10T09:00:00+08:00', updatedAt: '2026-08-27T12:00:00+08:00',
  },
];

// ---- Guest lookup map ----

export const MOCK_GUEST_MAP: Map<string, Guest> = new Map(
  MOCK_GUESTS.map((g) => [g.id, g]),
);
