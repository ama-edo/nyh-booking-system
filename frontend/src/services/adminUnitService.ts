/**
 * Admin Unit Service — Phase 3.7 & 4.5
 *
 * Real API integration for Unit Management.
 */

import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/lib/apiClient';
import type { AccommodationStatus, AccommodationType, Amenity } from '@/types/accommodation';
import type { AdminUnitRow, UnitFilterState, UnitStatsData } from '@/types/admin';

export interface CreateUnitInput {
  accommodationId: string;
  name: string;
  description: string;
  type: AccommodationType;
  capacity: number;
  pricePerNight: number;
  amenities?: Amenity[];
  images?: string[];
  status?: AccommodationStatus;
}

export interface RawUnitData {
  id: string;
  name: string;
  description?: string;
  type: AccommodationType;
  capacity: number;
  pricePerNight?: number;
  price_per_night?: number;
  status?: AccommodationStatus;
  images?: string[];
  amenities?: Amenity[];
  accommodationId?: string;
  accommodation_id?: string;
  accommodationName?: string;
  accommodationLocation?: string;
  accommodation?: { name?: string; location?: string };
  isOccupied?: boolean;
  currentBooking?: {
    id?: string;
    bookingId?: string;
    bookingNumber: string;
    guestName: string;
    checkIn: string;
    checkOut: string;
  };
}

export function toAdminUnitRow(u: RawUnitData): AdminUnitRow {
  return {
    id: u.id,
    name: u.name,
    description: u.description || '',
    type: u.type,
    capacity: u.capacity,
    pricePerNight: u.pricePerNight ?? u.price_per_night ?? 0,
    status: u.status || 'active',
    images: u.images || [],
    amenities: u.amenities || [],
    accommodationId: u.accommodationId ?? u.accommodation_id ?? '',
    accommodationName: u.accommodationName ?? u.accommodation?.name ?? 'Property',
    accommodationLocation: u.accommodationLocation ?? u.accommodation?.location ?? 'Bali, Indonesia',
    isOccupied: Boolean(u.isOccupied),
    currentBooking: u.currentBooking ? {
      bookingId: u.currentBooking.id ?? u.currentBooking.bookingId ?? '',
      bookingNumber: u.currentBooking.bookingNumber,
      guestName: u.currentBooking.guestName,
      checkIn: u.currentBooking.checkIn,
      checkOut: u.currentBooking.checkOut,
    } : undefined,
  };
}

export async function fetchAdminUnits(filters?: Partial<UnitFilterState>): Promise<AdminUnitRow[]> {
  const params = new URLSearchParams();
  if (filters?.accommodationId) params.set('accommodationId', filters.accommodationId);
  if (filters?.type) params.set('type', filters.type);
  if (filters?.status) params.set('status', filters.status);

  const query = params.toString() ? `?${params.toString()}` : '';
  const list = await apiGet<RawUnitData[]>(`/admin/units${query}`);
  return list.map(toAdminUnitRow);
}

export function calculateUnitStats(rows: AdminUnitRow[]): UnitStatsData {
  const totalUnits = rows.length;
  const activeUnits = rows.filter((r) => r.status === 'active').length;
  const occupiedUnits = rows.filter((r) => r.isOccupied).length;
  const maintenanceUnits = rows.filter((r) => r.status === 'maintenance').length;
  const totalPrice = rows.reduce((sum, r) => sum + r.pricePerNight, 0);
  const averagePricePerNight = totalUnits > 0 ? Math.round(totalPrice / totalUnits) : 0;
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  return {
    totalUnits,
    activeUnits,
    occupiedUnits,
    maintenanceUnits,
    averagePricePerNight,
    occupancyRate,
  };
}

export async function updateUnitStatus(
  unitId: string,
  newStatus: AccommodationStatus,
): Promise<void> {
  await apiPatch(`/admin/units/${unitId}/status`, { status: newStatus });
}

export async function updateUnitPrice(
  unitId: string,
  newPrice: number,
): Promise<void> {
  await apiPatch(`/admin/units/${unitId}/price`, { pricePerNight: newPrice });
}

export async function createAdminUnit(input: CreateUnitInput): Promise<AdminUnitRow> {
  const created = await apiPost<RawUnitData>('/admin/units', input);
  return toAdminUnitRow(created);
}

export async function updateAdminUnit(
  unitId: string,
  input: Partial<CreateUnitInput>,
): Promise<AdminUnitRow> {
  const updated = await apiPut<RawUnitData>(`/admin/units/${unitId}`, input);
  return toAdminUnitRow(updated);
}

export async function deleteAdminUnit(unitId: string): Promise<void> {
  await apiDelete(`/admin/units/${unitId}`);
}
