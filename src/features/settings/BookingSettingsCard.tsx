/**
 * BookingSettingsCard — Phase 3.12.
 *
 * Form card for system-wide booking rules:
 * min/max nights, cancellation window, deposit %, tax rate,
 * overbooking buffer, same-day booking, ID verification.
 */

import { useState, useEffect } from 'react';
import type { BookingSettings } from '@/types/admin';

interface BookingSettingsCardProps {
  data: BookingSettings;
  isSaving: boolean;
  onSave: (data: BookingSettings) => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm text-brand-950 bg-white border divide-warm-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition';

function FieldGroup({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-warm-700 uppercase tracking-wide">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-warm-400">{hint}</p>}
    </div>
  );
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-warm-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-brand-950">{label}</p>
        <p className="text-xs text-warm-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex w-11 h-6 rounded-full shrink-0 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-1 cursor-pointer',
          checked ? 'bg-brand-700' : 'bg-warm-300',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block w-5 h-5 mt-0.5 rounded-full bg-white shadow-sm transform transition-transform duration-200',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

export function BookingSettingsCard({ data, isSaving, onSave }: BookingSettingsCardProps) {
  const [form, setForm] = useState<BookingSettings>(data);

  useEffect(() => {
    setForm(data);
  }, [data]);

  function setNum(field: keyof BookingSettings, value: string) {
    const num = parseInt(value, 10);
    if (!isNaN(num)) setForm((prev) => ({ ...prev, [field]: num }));
  }

  function setBool(field: keyof BookingSettings, value: boolean) {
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
        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-brand-950">Aturan Pemesanan</p>
          <p className="text-xs text-warm-500">Konfigurasi batas malam, deposit, dan pajak</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Numeric Rules */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
          <FieldGroup label="Min Malam" htmlFor="min-nights" hint="Per pemesanan">
            <input
              id="min-nights"
              type="number"
              min={1}
              max={form.maxNights}
              value={form.minNights}
              onChange={(e) => setNum('minNights', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>

          <FieldGroup label="Maks Malam" htmlFor="max-nights" hint="Per pemesanan">
            <input
              id="max-nights"
              type="number"
              min={form.minNights}
              max={365}
              value={form.maxNights}
              onChange={(e) => setNum('maxNights', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>

          <FieldGroup label="Window Batal (Hari)" htmlFor="cancel-window" hint="Tanpa penalti">
            <input
              id="cancel-window"
              type="number"
              min={0}
              max={90}
              value={form.cancellationWindowDays}
              onChange={(e) => setNum('cancellationWindowDays', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>

          <FieldGroup label="Buffer Overbooking" htmlFor="overbook-buffer" hint="Unit cadangan">
            <input
              id="overbook-buffer"
              type="number"
              min={0}
              max={10}
              value={form.overbookingBuffer}
              onChange={(e) => setNum('overbookingBuffer', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>

          <FieldGroup label="Deposit (%)" htmlFor="deposit-pct" hint="Dari total tagihan">
            <input
              id="deposit-pct"
              type="number"
              min={0}
              max={100}
              value={form.depositPercent}
              onChange={(e) => setNum('depositPercent', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>

          <FieldGroup label="Tarif Pajak (%)" htmlFor="tax-rate" hint="PPN diterapkan">
            <input
              id="tax-rate"
              type="number"
              min={0}
              max={100}
              value={form.taxRatePercent}
              onChange={(e) => setNum('taxRatePercent', e.target.value)}
              className={inputClass}
            />
          </FieldGroup>
        </div>

        {/* Boolean Toggles */}
        <div className="rounded-xl border divide-warm-200 px-4 divide-y">
          <ToggleRow
            id="toggle-sameday"
            label="Izinkan Pemesanan Hari Ini"
            description="Tamu dapat memesan unit dengan check-in pada hari yang sama"
            checked={form.allowSameDayBooking}
            onChange={(v) => setBool('allowSameDayBooking', v)}
          />
          <ToggleRow
            id="toggle-idverif"
            label="Verifikasi Identitas Wajib"
            description="Tamu harus mengunggah KTP/Paspor sebelum check-in diproses"
            checked={form.requireIdVerification}
            onChange={(v) => setBool('requireIdVerification', v)}
          />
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
