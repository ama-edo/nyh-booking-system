/**
 * useAdminSettings — Phase 3.12 Settings React Query hooks.
 *
 * Provides:
 *   - useAdminSettings()     — fetch all settings data
 *   - useSettingsMutations() — save mutations for all four categories + staff CRUD
 *
 * Phase 4: service calls will be replaced with Laravel API calls.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchSettings,
  updatePropertySettings,
  updateBookingSettings,
  updateNotificationSettings,
  toggleStaffActive,
  updateStaffRole,
  addStaffMember,
} from '@/services/adminSettingsService';
import type {
  AdminSettingsData,
  PropertySettings,
  BookingSettings,
  NotificationSettings,
  AdminStaffRow,
} from '@/types/admin';

// ---- Query Key ----

const SETTINGS_KEY = ['admin', 'settings'] as const;

// ---- Fetch Hook ----

/**
 * Fetch all admin settings in one query.
 * 10-minute stale time — settings rarely change during a session.
 */
export function useAdminSettings() {
  return useQuery<AdminSettingsData, Error>({
    queryKey: SETTINGS_KEY,
    queryFn: fetchSettings,
    staleTime: 10 * 60 * 1000,
  });
}

// ---- Save Mutations ----

/**
 * Returns all settings mutation handlers.
 * Mutations optimistically update the React Query cache on success.
 */
export function useSettingsMutations() {
  const qc = useQueryClient();

  /** Patch the cached settings with a partial update. */
  function patchCache(patch: Partial<AdminSettingsData>) {
    qc.setQueryData<AdminSettingsData>(SETTINGS_KEY, (prev) =>
      prev ? { ...prev, ...patch } : undefined,
    );
  }

  const saveProperty = useMutation<PropertySettings, Error, PropertySettings>({
    mutationFn: updatePropertySettings,
    onSuccess: (data) => patchCache({ property: data }),
  });

  const saveBooking = useMutation<BookingSettings, Error, BookingSettings>({
    mutationFn: updateBookingSettings,
    onSuccess: (data) => patchCache({ booking: data }),
  });

  const saveNotifications = useMutation<
    NotificationSettings,
    Error,
    NotificationSettings
  >({
    mutationFn: updateNotificationSettings,
    onSuccess: (data) => patchCache({ notifications: data }),
  });

  const toggleActive = useMutation<
    AdminStaffRow,
    Error,
    { id: string; isActive: boolean }
  >({
    mutationFn: ({ id, isActive }) => toggleStaffActive(id, isActive),
    onSuccess: (updated) => {
      qc.setQueryData<AdminSettingsData>(SETTINGS_KEY, (prev) => {
        if (!prev) return undefined;
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === updated.id ? updated : s)),
        };
      });
    },
  });

  const changeRole = useMutation<
    AdminStaffRow,
    Error,
    { id: string; role: AdminStaffRow['role'] }
  >({
    mutationFn: ({ id, role }) => updateStaffRole(id, role),
    onSuccess: (updated) => {
      qc.setQueryData<AdminSettingsData>(SETTINGS_KEY, (prev) => {
        if (!prev) return undefined;
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === updated.id ? updated : s)),
        };
      });
    },
  });

  const addStaff = useMutation<
    AdminStaffRow,
    Error,
    { name: string; email: string; role: AdminStaffRow['role'] }
  >({
    mutationFn: addStaffMember,
    onSuccess: (newMember) => {
      qc.setQueryData<AdminSettingsData>(SETTINGS_KEY, (prev) => {
        if (!prev) return undefined;
        return { ...prev, staff: [...prev.staff, newMember] };
      });
    },
  });

  return { saveProperty, saveBooking, saveNotifications, toggleActive, changeRole, addStaff };
}
