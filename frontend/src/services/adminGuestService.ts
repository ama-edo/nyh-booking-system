/**
 * Admin Guest Service — Phase 3.8 & 4.5
 *
 * Real API integration for Guest Management.
 */

import { apiGet, apiPatch, apiPost } from '@/lib/apiClient';
import type { Guest } from '@/types/guest';
import type { AdminGuestRow, GuestStatsData } from '@/types/admin';

export interface CreateGuestInput {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  notes?: string;
}

export interface RawGuestData {
  id: string;
  fullName?: string;
  full_name?: string;
  email: string;
  phone: string;
  country?: string;
  notes?: string;
  totalBookings?: number;
  completedStays?: number;
  completedBookings?: number;
  totalSpend?: number;
  totalSpent?: number;
  stayStatus?: 'in_house' | 'upcoming' | 'past' | 'none';
  currentStayStatus?: 'in_house' | 'upcoming' | 'past' | 'none';
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
  bookings?: AdminGuestRow['bookings'];
}

export function toAdminGuestRow(g: RawGuestData): AdminGuestRow {
  return {
    id: g.id,
    fullName: g.fullName ?? g.full_name ?? 'Guest',
    email: g.email,
    phone: g.phone,
    country: g.country || 'Indonesia',
    notes: g.notes,
    createdAt: g.createdAt ?? g.created_at ?? new Date().toISOString(),
    updatedAt: g.updatedAt ?? g.updated_at ?? new Date().toISOString(),
    totalBookings: g.totalBookings ?? g.bookings?.length ?? 0,
    completedBookings: g.completedStays ?? g.completedBookings ?? 0,
    totalSpent: g.totalSpend ?? g.totalSpent ?? 0,
    currentStayStatus: g.stayStatus ?? g.currentStayStatus ?? 'none',
    bookings: g.bookings ?? [],
  };
}

export async function fetchAdminGuests(search?: string, country?: string): Promise<AdminGuestRow[]> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (country) params.set('country', country);

  const query = params.toString() ? `?${params.toString()}` : '';
  const list = await apiGet<RawGuestData[]>(`/admin/guests${query}`);
  return list.map(toAdminGuestRow);
}

export async function fetchAdminGuestById(id: string): Promise<AdminGuestRow | null> {
  try {
    const item = await apiGet<RawGuestData>(`/admin/guests/${id}`);
    return toAdminGuestRow(item);
  } catch {
    return null;
  }
}

export function calculateGuestStats(rows: AdminGuestRow[]): GuestStatsData {
  const totalGuests = rows.length;
  const inHouseGuests = rows.filter((g) => g.currentStayStatus === 'in_house').length;
  const returningGuests = rows.filter((g) => g.totalBookings > 1).length;
  const totalGuestRevenue = rows.reduce((sum, g) => sum + g.totalSpent, 0);

  return {
    totalGuests,
    inHouseGuests,
    returningGuests,
    totalGuestRevenue,
  };
}

export async function updateGuestNotes(guestId: string, notes: string): Promise<void> {
  await apiPatch(`/admin/guests/${guestId}`, { notes });
}

export async function updateGuestProfile(
  guestId: string,
  profile: Partial<Guest>,
): Promise<void> {
  await apiPatch(`/admin/guests/${guestId}`, profile);
}

export async function createAdminGuest(input: CreateGuestInput): Promise<AdminGuestRow> {
  const created = await apiPost<RawGuestData>('/admin/guests', input);
  return toAdminGuestRow(created);
}
