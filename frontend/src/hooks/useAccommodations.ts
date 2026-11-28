/**
 * useAccommodations — TanStack Query hooks for accommodation search and details.
 */

import { useQuery } from '@tanstack/react-query';
import {
  type AccommodationSearchParams,
  type AccommodationSearchResult,
  type UnitSearchResult,
  searchAccommodations,
  searchUnits,
  getAccommodationById,
  getAccommodationBookedRanges,
  getAccommodations,
} from '@/services/accommodationService';
import type { UnitBookedRanges } from '@/utils/availability';

export type { AccommodationSearchResult, UnitSearchResult };

export const accommodationKeys = {
  all: ['accommodations'] as const,
  featured: ['accommodations', 'featured'] as const,
  search: (params: AccommodationSearchParams) =>
    ['accommodations', 'search', params] as const,
  units: (params: AccommodationSearchParams) =>
    ['accommodations', 'units', params] as const,
  detail: (id: string | undefined) =>
    ['accommodations', 'detail', id] as const,
  bookedRanges: (id: string | undefined) =>
    ['accommodations', 'bookedRanges', id] as const,
};

export function useAccommodations(params: AccommodationSearchParams = {}) {
  return useQuery({
    queryKey: accommodationKeys.search(params),
    queryFn: () => searchAccommodations(params),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

export function useUnits(params: AccommodationSearchParams = {}) {
  return useQuery({
    queryKey: accommodationKeys.units(params),
    queryFn: () => searchUnits(params),
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });
}

export function useFeaturedAccommodations() {
  return useQuery({
    queryKey: accommodationKeys.featured,
    queryFn: () => getAccommodations(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAccommodation(id: string | undefined) {
  return useQuery({
    queryKey: accommodationKeys.detail(id),
    queryFn: () => (id ? getAccommodationById(id) : Promise.resolve(undefined)),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAccommodationBookedRanges(id: string | undefined) {
  return useQuery<UnitBookedRanges>({
    queryKey: accommodationKeys.bookedRanges(id),
    queryFn: () => (id ? getAccommodationBookedRanges(id) : Promise.resolve({})),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2,
  });
}
