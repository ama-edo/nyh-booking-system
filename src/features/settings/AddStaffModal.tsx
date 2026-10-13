/**
 * AddStaffModal — Phase 3.12.
 *
 * Modal dialog to invite a new staff member.
 * Fields: name, email, role (Admin/Staff).
 * Shows a success state after submission.
 */

import { useState } from 'react';
import type { AdminStaffRow } from '@/types/admin';
import { ADMIN_ROLE_LABELS } from '@/types/admin';

interface AddStaffModalProps {
  isOpen: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; email: string; role: AdminStaffRow['role'] }) => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm text-brand-950 bg-white border divide-warm-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent transition placeholder-warm-400';

const EMPTY_FORM = { name: '', email: '', role: 'staff' as AdminStaffRow['role'] };

export function AddStaffModal({ isOpen, isSaving, onClose, onSubmit }: AddStaffModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof EMPTY_FORM>>({});

  if (!isOpen) return null;

  function validate(): boolean {
    const errs: Partial<typeof EMPTY_FORM> = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';
    if (!form.email.trim()) errs.email = 'Email wajib diisi';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Format email tidak valid';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name: form.name.trim(), email: form.email.trim(), role: form.role });
    setSubmitted(true);
  }

  function handleClose() {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-staff-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-warm-100 flex items-center justify-between">
          <div>
            <h2 id="add-staff-title" className="text-base font-bold text-brand-950">
              Tambah Anggota Staf
            </h2>
            <p className="text-xs text-warm-500 mt-0.5">
              Undang staf baru untuk mengakses sistem admin
            </p>
          </div>
          <button
            type="button"
            id="add-staff-close"
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-warm-100 transition-colors text-warm-500 hover:text-brand-950"
            aria-label="Tutup modal"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        {submitted ? (
          /* Success State */
          <div className="px-6 py-12 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
              <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <div>
              <p className="text-base font-bold text-brand-950">Staf Berhasil Ditambahkan</p>
              <p className="text-sm text-warm-500 mt-1">
                <span className="font-medium text-brand-800">{form.name}</span> telah ditambahkan sebagai{' '}
                <span className="font-medium">{ADMIN_ROLE_LABELS[form.role]}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 bg-brand-900 text-white text-sm font-semibold rounded-lg hover:bg-brand-800 transition-colors mt-2"
            >
              Selesai
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="staff-name" className="text-xs font-semibold text-warm-700 uppercase tracking-wide">
                Nama Lengkap
              </label>
              <input
                id="staff-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className={[inputClass, errors.name ? 'border-red-400' : ''].join(' ')}
                placeholder="Budi Santoso"
                autoFocus
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="staff-email" className="text-xs font-semibold text-warm-700 uppercase tracking-wide">
                Alamat Email
              </label>
              <input
                id="staff-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className={[inputClass, errors.email ? 'border-red-400' : ''].join(' ')}
                placeholder="budi@nyh.id"
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* Role */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-warm-700 uppercase tracking-wide">
                Peran
              </label>
              <div className="flex gap-3">
                {(['staff', 'admin'] as const).map((r) => (
                  <label
                    key={r}
                    htmlFor={`staff-role-${r}`}
                    className={[
                      'flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 cursor-pointer transition-colors',
                      form.role === r
                        ? 'border-brand-500 bg-brand-50'
                        : 'divide-warm-200 hover:border-warm-300',
                    ].join(' ')}
                  >
                    <input
                      id={`staff-role-${r}`}
                      type="radio"
                      name="staff-role"
                      value={r}
                      checked={form.role === r}
                      onChange={() => setForm((p) => ({ ...p, role: r }))}
                      className="sr-only"
                    />
                    <div
                      className={[
                        'w-4 h-4 rounded-full border-2 flex items-center justify-center',
                        form.role === r ? 'border-brand-600' : 'border-warm-300',
                      ].join(' ')}
                    >
                      {form.role === r && (
                        <div className="w-2 h-2 rounded-full bg-brand-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-brand-950">{ADMIN_ROLE_LABELS[r]}</p>
                      <p className="text-xs text-warm-500">
                        {r === 'admin' ? 'Akses penuh' : 'Akses terbatas'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex gap-3 pt-2 border-t border-warm-100">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 text-sm font-semibold text-warm-700 bg-warm-100 rounded-lg hover:bg-warm-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                id="add-staff-submit"
                disabled={isSaving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-brand-900 text-white text-sm font-semibold rounded-lg hover:bg-brand-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Menambahkan…
                  </>
                ) : (
                  'Tambah Staf'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
