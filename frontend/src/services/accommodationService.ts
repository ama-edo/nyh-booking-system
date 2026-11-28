/**
 * Accommodation Service — Phase 4.5
 *
 * Real API integration with Laravel backend for public accommodations & availability.
 * Replaces all mock data.
 */

import { apiGet } from '@/lib/apiClient';
import type { Accommodation, AccommodationType, AccommodationUnit } from '@/types/accommodation';
import type { UnitBookedRanges } from '@/utils/availability';

// ---- Search / Filter Parameters ----

export interface AccommodationSearchParams {
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  type?: AccommodationType | '';
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'name_asc';
}

// ---- Search Result ----

export interface AccommodationSearchResult {
  accommodation: Accommodation;
  isAvailable: boolean;
  availableUnitCount: number;
}

interface AvailabilityCheckResponse {
  availableUnitIds: string[];
  checkIn: string;
  checkOut: string;
  count: number;
}

/**
 * Fetch all accommodations (optionally filtered by type)
 */
export async function getAccommodations(type?: AccommodationType | ''): Promise<Accommodation[]> {
  const url = type ? `/accommodations?type=${encodeURIComponent(type)}` : '/accommodations';
  return apiGet<Accommodation[]>(url);
}

/**
 * Get a single accommodation by ID from the API.
 */
export async function getAccommodationById(id: string): Promise<Accommodation | undefined> {
  try {
    return await apiGet<Accommodation>(`/accommodations/${id}`);
  } catch {
    return undefined;
  }
}

/**
 * Fetch booked date ranges for an accommodation's units.
 */
export async function getAccommodationBookedRanges(id: string): Promise<UnitBookedRanges> {
  try {
    return await apiGet<UnitBookedRanges>(`/accommodations/${id}/booked-ranges`);
  } catch {
    return {};
  }
}

/**
 * Search and filter accommodations against the backend API.
 */
export async function searchAccommodations(
  params: AccommodationSearchParams = {},
): Promise<AccommodationSearchResult[]> {
  const {
    checkIn,
    checkOut,
    adults = 1,
    children = 0,
    type,
    minPrice,
    maxPrice,
    sortBy = 'price_asc',
  } = params;

  // 1. Fetch accommodations
  let accommodations = await getAccommodations(type);

  // 2. Client-side price filters (if provided)
  if (minPrice !== undefined) {
    accommodations = accommodations.filter((acc) => acc.startingPrice >= minPrice);
  }
  if (maxPrice !== undefined) {
    accommodations = accommodations.filter((acc) => acc.startingPrice <= maxPrice);
  }

  // 3. Availability check via backend /api/availability if dates provided
  let availableUnitIdsSet: Set<string> | null = null;
  const hasDates = Boolean(checkIn && checkOut);

  if (hasDates) {
    try {
      const avail = await apiGet<AvailabilityCheckResponse>(
        `/availability?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`,
      );
      availableUnitIdsSet = new Set(avail.availableUnitIds);
    } catch {
      availableUnitIdsSet = new Set();
    }
  }

  // 4. Sort
  accommodations = [...accommodations].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.startingPrice - b.startingPrice;
      case 'price_desc':
        return b.startingPrice - a.startingPrice;
      case 'name_asc':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  // 5. Map to search result
  return accommodations.map((accommodation) => {
    if (!hasDates || availableUnitIdsSet === null) {
      const activeUnits = accommodation.units.filter((u) => u.status === 'active');
      return {
        accommodation,
        isAvailable: activeUnits.length > 0,
        availableUnitCount: activeUnits.length,
      };
    }

    const availableMatchingUnits = accommodation.units.filter(
      (u) => u.status === 'active' && availableUnitIdsSet!.has(u.id),
    );

    return {
      accommodation,
      isAvailable: availableMatchingUnits.length > 0,
      availableUnitCount: availableMatchingUnits.length,
    };
  });
}

/**
 * Get distinct accommodation types.
 */
export async function getAccommodationTypes(): Promise<AccommodationType[]> {
  const all = await getAccommodations();
  const types = new Set(all.map((a) => a.type));
  return Array.from(types);
}

// ---- Unit-level listing (AccommodationsPage) ----

export interface UnitSearchResult {
  unit: AccommodationUnit;
  /** Parent property — used for name, location and fallback image */
  accommodation: Accommodation;
  isAvailable: boolean;
}

/**
 * Search all bookable units across every accommodation (flattened list).
 * Data comes from the same GET /api/accommodations endpoint (units are nested),
 * so no backend change is required.
 *
 * - `type` filters on the unit type (falls back to the parent accommodation type)
 * - `minPrice` / `maxPrice` / `sortBy` operate on unit.pricePerNight
 * - Availability uses /api/availability when dates are provided
 */
export async function searchUnits(
  params: AccommodationSearchParams = {},
): Promise<UnitSearchResult[]> {
  const {
    checkIn,
    checkOut,
    adults = 1,
    children = 0,
    type,
    minPrice,
    maxPrice,
    sortBy = 'price_asc',
  } = params;

  // 1. Fetch all accommodations (type filter applied at unit level below)
  const accommodations = await getAccommodations();

  // 2. Flatten to active units
  let units = accommodations.flatMap((accommodation) =>
    accommodation.units
      .filter((unit) => unit.status === 'active')
      .map((unit) => ({ unit, accommodation })),
  );

  // 3. Filters
  if (type) {
    units = units.filter(({ unit, accommodation }) => (unit.type || accommodation.type) === type);
  }
  if (minPrice !== undefined) {
    units = units.filter(({ unit }) => unit.pricePerNight >= minPrice);
  }
  if (maxPrice !== undefined) {
    units = units.filter(({ unit }) => unit.pricePerNight <= maxPrice);
  }

  // 4. Availability check if dates provided
  let availableUnitIdsSet: Set<string> | null = null;
  if (checkIn && checkOut) {
    try {
      const avail = await apiGet<AvailabilityCheckResponse>(
        `/availability?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`,
      );
      availableUnitIdsSet = new Set(avail.availableUnitIds.map(String));
    } catch {
      availableUnitIdsSet = new Set();
    }
  }

  // 5. Sort
  units.sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.unit.pricePerNight - b.unit.pricePerNight;
      case 'price_desc':
        return b.unit.pricePerNight - a.unit.pricePerNight;
      case 'name_asc':
        return a.unit.name.localeCompare(b.unit.name);
      default:
        return 0;
    }
  });

  // 6. Map to result
  return units.map(({ unit, accommodation }) => ({
    unit,
    accommodation,
    isAvailable: availableUnitIdsSet === null ? true : availableUnitIdsSet.has(String(unit.id)),
  }));
}
