/**
 * PropertySettingsCard — Phase 3.12.
 *
 * Form card for editing property identity and operational defaults:
 * name, contact email/phone, address, timezone, check-in/out times,
 * logo URL, website URL.
 */

import { useState, useEffect } from 'react';
import type { PropertySettings } from '@/types/admin';

interface PropertySettingsCardProps {
  data: PropertySettings;
  isSaving: boolean;
  onSave: (data: PropertySettings) => void;
}

const TIMEZONES = [
  'Asia/Jakarta',
  'Asia/Makassar',
  'Asia/Jayapura',
  'Asia/Singapore',
  'Asia/Kuala_Lumpur',
];

// ---- Field Components ----

function FieldGroup({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-warm-700 uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  'w-full px-3 py-2 text-sm text-brand-950 bg-white border divide-warm-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition placeholder-warm-400';

// ---- Component ----

export function PropertySettingsCard({ data, isSaving, onSave }: PropertySettingsCardProps) {
  const [form, setForm] = useState<PropertySettings>(data);

  // Sync when parent data changes (e.g. after successful save)
  useEffect(() => {
    setForm(data);
  }, [data]);

  function handleChange(field: keyof PropertySettings, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(form);
  }

  const isDirty = JSON.stringify(form) !== JSON.stringify(data);

  return (
    <div className="bg-white rounded-2xl border divide-warm-200 shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-warm-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-brand-700" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-brand-950">Identitas Properti</p>
          <p className="text-xs text-warm-500">Informasi dasar dan kontak properti</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <FieldGroup label="Nama Properti" htmlFor="prop-name">
              <input
                id="prop-name"
                type="text"
                value={form.propertyName}
                onChange={(e) => handleChange('propertyName', e.target.value)}
                className={inputClass}
                placeholder="NYH Hospitality"
              />
            </FieldGroup>
          </div>

          <FieldGroup label="Email Kontak" htmlFor="prop-email">
            <input
              id="prop-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
              className={inputClass}
              placeholder="reservations@nyh.id"
            />
          </FieldGroup>

          <FieldGroup label="Telepon Kontak" htmlFor="prop-phone">
            <input
              id="prop-phone"
              type="tel"
              value={form.contactPhone}
              onChange={(e) => handleChange('contactPhone', e.target.value)}
              className={inputClass}
              placeholder="+62 361 123 4567"
            />
          </FieldGroup>

          <div className="sm:col-span-2">
            <FieldGroup label="Alamat" htmlFor="prop-address">
              <input
                id="prop-address"
                type="text"
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className={inputClass}
                placeholder="Jl. Raya Ubud No. 88"
              />
            </FieldGroup>
          </div>

          <FieldGroup label="Kota / Wilayah" htmlFor="prop-city">
            <input
              id="prop-city"
              type="text"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className={inputClass}
              placeholder="Ubud, Bali"
            />
          </FieldGroup>

          <FieldGroup label="Negara" htmlFor="prop-country">
            <input
              id="prop-country"
              type="text"
              value={form.country}
              onChange={(e) => handleChange('country', e.target.value)}
              className={inputClass}
              placeholder="Indonesia"
            />
          </FieldGroup>

          <FieldGroup label="Zona Waktu" htmlFor="prop-timezone">
            <select
              id="prop-timezone"
              value={form.timezone}
              onChange={(e) => handleChange('timezone', e.target.value)}
              className={inputClass}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </FieldGroup>

          <div className="flex gap-3">
            <FieldGroup label="Jam Check-In" htmlFor="prop-checkin">
              <input
                id="prop-checkin"
                type="time"
                value={form.checkInTime}
                onChange={(e) => handleChange('checkInTime', e.target.value)}
                className={inputClass}
              />
            </FieldGroup>
            <FieldGroup label="Jam Check-Out" htmlFor="prop-checkout">
              <input
                id="prop-checkout"
                type="time"
                value={form.checkOutTime}
                onChange={(e) => handleChange('checkOutTime', e.target.value)}
                className={inputClass}
              />
            </FieldGroup>
          </div>

          <FieldGroup label="URL Logo" htmlFor="prop-logo">
            <input
              id="prop-logo"
              type="url"
              value={form.logoUrl}
              onChange={(e) => handleChange('logoUrl', e.target.value)}
              className={inputClass}
              placeholder="https://cdn.nyh.id/logo.png"
            />
          </FieldGroup>

          <FieldGroup label="URL Website" htmlFor="prop-website">
            <input
              id="prop-website"
              type="url"
              value={form.websiteUrl}
              onChange={(e) => handleChange('websiteUrl', e.target.value)}
              className={inputClass}
              placeholder="https://nyh.id"
            />
          </FieldGroup>
        </div>

        {/* Actions */}
        <div className="flex justify-end pt-2 border-t border-warm-100">
          <button
            type="submit"
            disabled={isSaving || !isDirty}
            className="flex items-center gap-2 px-5 py-2 bg-brand-900 text-white text-sm font-semibold rounded-lg hover:bg-brand-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Menyimpan…
              </>
            ) : (
              'Simpan Perubahan'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
