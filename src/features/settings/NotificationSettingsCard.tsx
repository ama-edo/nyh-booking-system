/**
 * NotificationSettingsCard — Phase 3.12.
 *
 * Toggle switches for email/push notification preferences.
 * Each toggle immediately calls onSave (no separate save button)
 * to give a snappy, mobile-app-like feel.
 */

import { useState, useEffect } from 'react';
import type { NotificationSettings } from '@/types/admin';

interface NotificationSettingsCardProps {
  data: NotificationSettings;
  isSaving: boolean;
  onSave: (data: NotificationSettings) => void;
}

interface NotifItem {
  key: keyof NotificationSettings;
  label: string;
  description: string;
  iconPath: string;
  iconBg: string;
  iconColor: string;
}

const NOTIF_ITEMS: NotifItem[] = [
  {
    key: 'newBooking',
    label: 'Pemesanan Baru',
    description: 'Terima notifikasi setiap kali pemesanan baru masuk ke sistem',
    iconPath: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    key: 'cancellation',
    label: 'Pembatalan Pemesanan',
    description: 'Notifikasi ketika tamu membatalkan pemesanan mereka',
    iconPath: 'M6 18L18 6M6 6l12 12',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-500',
  },
  {
    key: 'paymentReceived',
    label: 'Pembayaran Diterima',
    description: 'Konfirmasi saat transfer atau pembayaran tamu berhasil dikonfirmasi',
    iconPath: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z',
    iconBg: 'bg-brand-50',
    iconColor: 'text-brand-700',
  },
  {
    key: 'checkInReminder',
    label: 'Pengingat Check-In',
    description: 'Email pengingat dikirim ke staff 24 jam sebelum tamu tiba',
    iconPath: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  {
    key: 'lowAvailability',
    label: 'Stok Unit Menipis',
    description: 'Peringatan ketika ketersediaan unit mendekati batas buffer overbooking',
    iconPath: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500',
  },
  {
    key: 'dailySummary',
    label: 'Ringkasan Harian',
    description: 'Laporan singkat operasional dikirim setiap pagi pukul 07.00',
    iconPath: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
  },
];

export function NotificationSettingsCard({
  data,
  isSaving,
  onSave,
}: NotificationSettingsCardProps) {
  const [form, setForm] = useState<NotificationSettings>(data);

  useEffect(() => {
    setForm(data);
  }, [data]);

  function handleToggle(key: keyof NotificationSettings) {
    const updated = { ...form, [key]: !form[key] };
    setForm(updated);
    onSave(updated);
  }

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-warm-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-brand-950">Notifikasi Email</p>
            <p className="text-xs text-warm-500">Atur event yang memicu notifikasi ke staff</p>
          </div>
        </div>
        {isSaving && (
          <div className="flex items-center gap-1.5 text-xs text-warm-500">
            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Menyimpan…
          </div>
        )}
      </div>

      {/* Toggle List */}
      <div className="divide-y divide-warm-100">
        {NOTIF_ITEMS.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-4 px-6 py-4 hover:bg-warm-50 transition-colors"
          >
            {/* Icon */}
            <div
              className={[
                'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                item.iconBg,
                item.iconColor,
              ].join(' ')}
            >
              <svg
                className="w-4.5 h-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d={item.iconPath} />
              </svg>
            </div>

            {/* Label */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-brand-950">{item.label}</p>
              <p className="text-xs text-warm-500 mt-0.5 leading-relaxed">{item.description}</p>
            </div>

            {/* Toggle */}
            <button
              type="button"
              id={`notif-${item.key}`}
              role="switch"
              aria-checked={form[item.key]}
              onClick={() => handleToggle(item.key)}
              className={[
                'relative inline-flex w-11 h-6 rounded-full shrink-0 transition-colors duration-200',
                'focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-1 cursor-pointer',
                form[item.key] ? 'bg-brand-700' : 'bg-warm-300',
              ].join(' ')}
            >
              <span
                className={[
                  'inline-block w-5 h-5 mt-0.5 rounded-full bg-white shadow-sm transform transition-transform duration-200',
                  form[item.key] ? 'translate-x-5' : 'translate-x-0.5',
                ].join(' ')}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
