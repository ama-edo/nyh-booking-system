/**
 * AddGuestModal — Phase 3.8 Guest Management.
 *
 * Accessible modal dialog to register a new guest profile manually.
 */

import { useState } from 'react';
import { Button } from '@/components/ui';
import type { CreateGuestInput } from '@/services/adminGuestService';

interface AddGuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateGuestInput) => Promise<void>;
}

export function AddGuestModal({ isOpen, onClose, onSubmit }: AddGuestModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Indonesia');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter the guest full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setError('Please enter a contact phone number.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSubmit({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim() || 'Indonesia',
        notes: notes.trim() || undefined,
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setNotes('');
      onClose();
    } catch {
      setError('Failed to create guest profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-950/40 backdrop-blur-xs z-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-modal-title"
          className="bg-white rounded-3xl border divide-warm-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-warm-100 bg-warm-50/50">
            <div>
              <h2 id="guest-modal-title" className="text-lg font-bold text-brand-950">
                Register New Guest
              </h2>
              <p className="text-xs text-warm-500 mt-0.5">
                Create a guest profile for direct bookings or walk-ins.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-warm-400 hover:text-brand-950 hover:bg-warm-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-700 text-xs">
                {error}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Wayan Sudarma"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="wayan@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812-3456-7890"
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 font-mono"
                />
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Country of Residence *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Indonesia, Australia, Germany"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Staff Notes */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Internal Staff Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes regarding guest preferences or VIP status..."
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-warm-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-warm-600 hover:text-warm-900 bg-white hover:bg-warm-100 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Registering...' : 'Register Guest'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
