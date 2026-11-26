/**
 * SettingsPage — Phase 3.12 System Settings.
 *
 * Multi-tab settings dashboard for NYH Booking System:
 *   • Property      — identity, contact, timezone, check-in/out times
 *   • Booking Rules — min/max nights, cancellation, deposit, tax rate
 *   • Notifications — email event toggles
 *   • Staff & Roles — user management table + invite modal (admin only)
 */

import { useState } from 'react';
import { AdminPageContainer } from '@/components/admin/AdminPageContainer';
import { AdminErrorState } from '@/components/admin/AdminErrorState';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAdminSettings, useSettingsMutations } from '@/hooks/useAdminSettings';
import { PropertySettingsCard } from '@/features/settings/PropertySettingsCard';
import { BookingSettingsCard } from '@/features/settings/BookingSettingsCard';
import { NotificationSettingsCard } from '@/features/settings/NotificationSettingsCard';
import { StaffTable } from '@/features/settings/StaffTable';
import { AddStaffModal } from '@/features/settings/AddStaffModal';
import type { SettingsTab } from '@/types/admin';

// ---- Tab Config ----

interface TabItem {
  id: SettingsTab;
  label: string;
  iconPath: string;
  adminOnly?: boolean;
}

const TABS: TabItem[] = [
  {
    id: 'property',
    label: 'Properti',
    iconPath:
      'M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z',
  },
  {
    id: 'booking',
    label: 'Aturan Pemesanan',
    iconPath:
      'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z',
  },
  {
    id: 'notifications',
    label: 'Notifikasi',
    iconPath:
      'M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0',
  },
  {
    id: 'staff',
    label: 'Staf & Peran',
    iconPath:
      'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    adminOnly: true,
  },
];

// ---- Component ----

export function SettingsPage() {
  const { currentAdmin, role } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('property');
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useAdminSettings();
  const { saveProperty, saveBooking, saveNotifications, toggleActive, changeRole, addStaff } =
    useSettingsMutations();

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  // Filter tabs based on role
  const visibleTabs = TABS.filter((t) => !t.adminOnly || role === 'admin');

  // ---- Error State ----
  if (isError) {
    return (
      <AdminPageContainer title="Pengaturan" subtitle="Konfigurasi sistem dan preferensi operasional.">
        <AdminErrorState
          title="Gagal memuat pengaturan"
          message="Terjadi kendala saat mengambil data konfigurasi. Silakan coba lagi."
          onRetry={() => void refetch()}
        />
      </AdminPageContainer>
    );
  }

  // ---- Actions slot ----
  const actions =
    activeTab === 'staff' && role === 'admin' ? (
      <button
        type="button"
        id="open-add-staff-modal"
        onClick={() => setShowAddStaff(true)}
        className="flex items-center gap-2 px-4 py-2 bg-brand-900 text-white text-sm font-semibold rounded-lg hover:bg-brand-800 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Tambah Staf
      </button>
    ) : undefined;

  return (
    <AdminPageContainer
      title="Pengaturan"
      subtitle="Konfigurasi sistem, aturan pemesanan, notifikasi, dan manajemen staf."
      actions={actions}
    >
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-brand-950 text-white text-xs rounded-xl shadow-xl border border-warm-700 animate-in fade-in slide-in-from-bottom-2">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          <span>{toast}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b divide-warm-200 overflow-x-auto">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            id={`settings-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={[
              'flex items-center gap-2 pb-3 px-3 text-xs font-semibold whitespace-nowrap',
              'border-b-2 -mb-px transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'border-brand-900 text-brand-950'
                : 'border-transparent text-warm-500 hover:text-brand-900',
            ].join(' ')}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d={tab.iconPath} />
            </svg>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading skeleton */}
      {isLoading && <TableSkeleton rows={4} cols={2} />}

      {/* ---- Property Tab ---- */}
      {!isLoading && data && activeTab === 'property' && (
        <PropertySettingsCard
          data={data.property}
          isSaving={saveProperty.isPending}
          onSave={(updated) => {
            saveProperty.mutate(updated, {
              onSuccess: () => showToast('Pengaturan properti berhasil disimpan.'),
            });
          }}
        />
      )}

      {/* ---- Booking Rules Tab ---- */}
      {!isLoading && data && activeTab === 'booking' && (
        <BookingSettingsCard
          data={data.booking}
          isSaving={saveBooking.isPending}
          onSave={(updated) => {
            saveBooking.mutate(updated, {
              onSuccess: () => showToast('Aturan pemesanan berhasil disimpan.'),
            });
          }}
        />
      )}

      {/* ---- Notifications Tab ---- */}
      {!isLoading && data && activeTab === 'notifications' && (
        <NotificationSettingsCard
          data={data.notifications}
          isSaving={saveNotifications.isPending}
          onSave={(updated) => {
            saveNotifications.mutate(updated, {
              onSuccess: () => showToast('Preferensi notifikasi diperbarui.'),
            });
          }}
        />
      )}

      {/* ---- Staff Tab (admin only) ---- */}
      {!isLoading && data && activeTab === 'staff' && (
        <>
          {/* Summary strip */}
          <div className="flex items-center gap-6 px-5 py-4 bg-warm-50 rounded-2xl border divide-warm-200 text-sm">
            <div>
              <span className="text-2xl font-bold text-brand-950">{data.staff.length}</span>
              <span className="ml-1 text-warm-600 text-xs">total staf</span>
            </div>
            <div className="w-px h-8 bg-warm-200" />
            <div>
              <span className="text-2xl font-bold text-emerald-600">
                {data.staff.filter((s) => s.isActive).length}
              </span>
              <span className="ml-1 text-warm-600 text-xs">aktif</span>
            </div>
            <div className="w-px h-8 bg-warm-200" />
            <div>
              <span className="text-2xl font-bold text-brand-800">
                {data.staff.filter((s) => s.role === 'admin').length}
              </span>
              <span className="ml-1 text-warm-600 text-xs">administrator</span>
            </div>
          </div>

          <StaffTable
            staff={data.staff}
            currentAdminId={currentAdmin?.id ?? ''}
            isLoading={false}
            onToggleActive={(id, isActive) => {
              toggleActive.mutate(
                { id, isActive },
                {
                  onSuccess: (s) =>
                    showToast(
                      `Akun ${s.name} berhasil ${s.isActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
                    ),
                },
              );
            }}
            onChangeRole={(id, r) => {
              changeRole.mutate(
                { id, role: r },
                {
                  onSuccess: (s) =>
                    showToast(`Peran ${s.name} diubah menjadi ${s.role}.`),
                },
              );
            }}
          />
        </>
      )}

      {/* Add Staff Modal */}
      <AddStaffModal
        isOpen={showAddStaff}
        isSaving={addStaff.isPending}
        onClose={() => setShowAddStaff(false)}
        onSubmit={(formData) => {
          addStaff.mutate(formData, {
            onSuccess: (s) => {
              showToast(`${s.name} berhasil ditambahkan sebagai ${s.role}.`);
            },
          });
        }}
      />
    </AdminPageContainer>
  );
}
