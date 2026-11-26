/**
 * Canonical accommodation types for NYH Booking System.
 * These types map directly to the Laravel backend API response shape.
 */

// ---- Accommodation Type ----

export type AccommodationType =
  | 'private_room'
  | 'villa'
  | 'dormitory';

export const ACCOMMODATION_TYPE_LABELS: Record<AccommodationType, string> = {
  private_room: 'Private Room',
  villa: 'Villa',
  dormitory: 'Student Accommodation',
};

// ---- Accommodation Status ----

export type AccommodationStatus = 'active' | 'inactive' | 'maintenance';

// ---- Amenity ----

export interface Amenity {
  id: string;
  name: string;
  icon?: string;
}

// ---- Accommodation Unit ----

/**
 * A single bookable unit (room, villa, dorm bed/room).
 * Corresponds to the "Room / Unit" entity in DATA_MODEL.md.
 */
export interface AccommodationUnit {
  id: string;
  name: string;
  description: string;
  type: AccommodationType;
  capacity: number;       // max number of guests
  pricePerNight: number;  // in IDR, as integer (avoid float monetary errors)
  status: AccommodationStatus;
  images: string[];       // ordered array of image URLs
  amenities: Amenity[];
  accommodationId: string; // parent property ID
}

// ---- Accommodation Property ----

/**
 * A property containing one or more bookable units.
 * Supports the hierarchy: Property → Unit → Booking.
 */
export interface Accommodation {
  id: string;
  name: string;
  description: string;
  type: AccommodationType;
  location: string;
  address?: string;
  images: string[];
  amenities: Amenity[];
  units: AccommodationUnit[];
  /** Lowest price per night across available units */
  startingPrice: number;
}
