/**
 * Admin Accommodation Service — Phase 3.6 & 4.5
 *
 * Real API integration for Admin Accommodation Management.
 */

import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/apiClient';
import type { AccommodationStatus, AccommodationType } from '@/types/accommodation';
import type { AdminAccommodationRow, AccommodationStatsData } from '@/types/admin';

export interface CreateAccommodationInput {
  name: string;
  type: AccommodationType;
  location: string;
  address?: string;
  startingPrice: number;
  description: string;
  images?: string[];
  amenities?: { id: string; name: string; icon?: string }[];
  status?: AccommodationStatus;
}

export interface RawAccommodationData {
  id: string;
  name: string;
  description?: string;
  type: AccommodationType;
  location: string;
  address?: string;
  images?: string[];
  amenities?: { id: string; name: string; icon?: string }[];
  startingPrice?: number;
  starting_price?: number;
  status?: AccommodationStatus;
  totalUnits?: number;
  activeUnits?: number;
  totalCapacity?: number;
  units?: Array<{ id: string; name: string; status?: string; capacity?: number }>;
}

export function toAdminAccommodationRow(acc: RawAccommodationData): AdminAccommodationRow {
  const units = acc.units ?? [];
  const unitCount = acc.totalUnits ?? units.length;
  const activeUnitCount = acc.activeUnits ?? units.filter((u) => u.status === 'active').length;
  const totalCapacity = acc.totalCapacity ?? units.reduce((sum, u) => sum + (u.capacity || 0), 0);

  return {
    id: acc.id,
    name: acc.name,
    description: acc.description || '',
    type: acc.type,
    location: acc.location,
    address: acc.address || acc.location,
    images: acc.images || [],
    amenities: acc.amenities || [],
    startingPrice: acc.startingPrice ?? acc.starting_price ?? 0,
    status: acc.status || 'active',
    unitCount,
    activeUnitCount,
    totalCapacity,
    units: units as AdminAccommodationRow['units'],
  };
}

export async function fetchAdminAccommodations(): Promise<AdminAccommodationRow[]> {
  const items = await apiGet<RawAccommodationData[]>('/admin/accommodations');
  return items.map(toAdminAccommodationRow);
}

export function calculateAccommodationStats(rows: AdminAccommodationRow[]): AccommodationStatsData {
  const typeCounts: Record<AccommodationType, number> = {
    private_room: 0,
    villa: 0,
    dormitory: 0,
  };

  let totalUnits = 0;
  let activeUnits = 0;

  for (const row of rows) {
    if (row.type in typeCounts) {
      typeCounts[row.type]++;
    }
    totalUnits += row.unitCount;
    activeUnits += row.activeUnitCount;
  }

  return {
    totalProperties: rows.length,
    totalUnits,
    activeUnits,
    typeCounts,
  };
}

export async function updateAccommodationStatus(
  id: string,
  newStatus: AccommodationStatus,
): Promise<void> {
  await apiPut(`/admin/accommodations/${id}`, { status: newStatus });
}

export async function createAdminAccommodation(
  input: CreateAccommodationInput,
): Promise<AdminAccommodationRow> {
  const created = await apiPost<RawAccommodationData>('/admin/accommodations', input);
  return toAdminAccommodationRow(created);
}

export async function updateAdminAccommodation(
  id: string,
  input: Partial<CreateAccommodationInput>,
): Promise<AdminAccommodationRow> {
  const updated = await apiPut<RawAccommodationData>(`/admin/accommodations/${id}`, input);
  return toAdminAccommodationRow(updated);
}

export async function deleteAdminAccommodation(id: string): Promise<void> {
  await apiDelete(`/admin/accommodations/${id}`);
}
