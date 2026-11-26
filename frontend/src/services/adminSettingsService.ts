/**
 * adminSettingsService — Phase 3.12 Settings data layer.
 *
 * Connected to Laravel backend:
 *   GET    /api/admin/settings
 *   PUT    /api/admin/settings/property
 *   PUT    /api/admin/settings/booking
 *   PUT    /api/admin/settings/notifications
 *   GET    /api/admin/settings/staff
 *   POST   /api/admin/settings/staff
 *   PATCH  /api/admin/settings/staff/:id/role
 *   PATCH  /api/admin/settings/staff/:id/active
 */

import { apiGet, apiPut, apiPost, apiPatch } from '@/lib/apiClient';
import type {
  AdminSettingsData,
  PropertySettings,
  BookingSettings,
  NotificationSettings,
  AdminStaffRow,
} from '@/types/admin';

/** Fetch all settings categories in a single call. */
export async function fetchSettings(): Promise<AdminSettingsData> {
  return apiGet<AdminSettingsData>('/admin/settings');
}

/** Persist updated property settings. */
export async function updatePropertySettings(
  data: PropertySettings,
): Promise<PropertySettings> {
  return apiPut<PropertySettings>('/admin/settings/property', data);
}

/** Persist updated booking rule settings. */
export async function updateBookingSettings(
  data: BookingSettings,
): Promise<BookingSettings> {
  return apiPut<BookingSettings>('/admin/settings/booking', data);
}

/** Persist updated notification preferences. */
export async function updateNotificationSettings(
  data: NotificationSettings,
): Promise<NotificationSettings> {
  return apiPut<NotificationSettings>('/admin/settings/notifications', data);
}

/** Toggle a staff member's active status. */
export async function toggleStaffActive(
  id: string,
  isActive: boolean,
): Promise<AdminStaffRow> {
  return apiPatch<AdminStaffRow>(`/admin/settings/staff/${id}/active`, {
    isActive,
  });
}

/** Update a staff member's role. */
export async function updateStaffRole(
  id: string,
  role: AdminStaffRow['role'],
): Promise<AdminStaffRow> {
  return apiPatch<AdminStaffRow>(`/admin/settings/staff/${id}/role`, {
    role,
  });
}

/** Add a new staff member. */
export async function addStaffMember(data: {
  name: string;
  email: string;
  role: AdminStaffRow['role'];
}): Promise<AdminStaffRow> {
  return apiPost<AdminStaffRow>('/admin/settings/staff', data);
}
