/**
 * Canonical guest types for NYH Booking System.
 * Guest information fields defined in MASTER_BRIEFING.md §14.
 */

// ---- Guest ----

export interface Guest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  notes?: string;
  createdAt: string;  // ISO datetime string
  updatedAt: string;  // ISO datetime string
}

// ---- Guest Form Data ----

/**
 * Data collected from the guest information form (Phase 2.6).
 * Separate from Guest to allow the form to be used before
 * a guest record is created in the backend.
 */
export interface GuestFormData {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  specialRequests?: string;
}
