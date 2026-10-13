/**
 * GuestDetailPanel — Phase 3.8 Guest Management.
 *
 * Slide-over panel featuring:
 * - Guest profile overview and direct communication links (mail, phone)
 * - Lifetime metrics (Total Spend, Total Bookings, Completed Stays)
 * - Editable internal staff/admin notes with instant optimistic update
 * - Full booking history timeline with status badges, financial breakdown, and links to Bookings
 */

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Badge, BookingStatusBadge, PaymentStatusBadge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminGuestRow } from '@/types/admin';

interface GuestDetailPanelProps {
  guest: AdminGuestRow | null;
  onClose: () => void;
  onNotesChange: (guestId: string, notes: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function GuestStayStatusBadge({ status }: { status: AdminGuestRow['currentStayStatus'] }) {
  if (status === 'in_house') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        Currently In-House
      </span>
    );
  }
  if (status === 'upcoming') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        Upcoming Reservation
      </span>
    );
  }
  if (status === 'past') {
    return <Badge variant="neutral">Past Guest</Badge>;
  }
  return <Badge variant="neutral">No Stays Yet</Badge>;
}

export function GuestDetailPanel({
  guest,
  onClose,
  onNotesChange,
}: GuestDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [notesInput, setNotesInput] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (guest) {
      setNotesInput(guest.notes || '');
      setIsSaved(false);
    }
  }, [guest?.id, guest?.notes]);

  // Close on Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Focus trap on open
  useEffect(() => {
    if (guest) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [guest?.id]);

  const isOpen = guest !== null;

  function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!guest) return;
    onNotesChange(guest.id, notesInput.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={[
          'fixed inset-0 bg-brand-950/40 z-30 transition-opacity duration-300',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={guest ? `${guest.fullName} profile` : 'Guest profile'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-[560px] bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {guest && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4.5 border-b border-warm-100 shrink-0 bg-white">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-800 font-bold flex items-center justify-center text-sm shrink-0 border border-brand-200 shadow-xs">
                  {getInitials(guest.fullName)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-warm-400 font-semibold uppercase tracking-wider">
                      {guest.id}
                    </span>
                    <GuestStayStatusBadge status={guest.currentStayStatus} />
                  </div>
                  <h2 className="text-lg font-bold text-brand-950 leading-tight">
                    {guest.fullName}
                  </h2>
                </div>
              </div>

              <button
                data-close-btn
                onClick={onClose}
                className="p-2 rounded-xl text-warm-500 hover:text-brand-950 hover:bg-warm-100 transition-colors"
                aria-label="Close guest profile"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Contact Information */}
              <div className="bg-warm-50/80 rounded-2xl border divide-warm-200/90 p-4">
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Contact & Origin
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-warm-400 block mb-0.5">Email</span>
                    <a
                      href={`mailto:${guest.email}`}
                      className="text-brand-600 hover:underline font-medium break-all"
                    >
                      {guest.email}
                    </a>
                  </div>
                  <div>
                    <span className="text-warm-400 block mb-0.5">Phone Number</span>
                    <a
                      href={`tel:${guest.phone}`}
                      className="text-brand-600 hover:underline font-medium font-mono"
                    >
                      {guest.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-warm-400 block mb-0.5">Country of Residence</span>
                    <span className="text-brand-950 font-medium">
                      {guest.country}
                    </span>
                  </div>
                  <div>
                    <span className="text-warm-400 block mb-0.5">Member Since</span>
                    <span className="text-warm-600 font-medium">
                      {guest.createdAt ? new Date(guest.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '2026'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Lifetime Metrics Summary */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Guest Value & Stay History
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white border divide-warm-200 rounded-2xl p-3.5 text-center shadow-xs">
                    <span className="text-[11px] text-warm-400 block mb-1">Cumulative LTV</span>
                    <div className="font-bold text-brand-950 font-mono text-sm leading-snug">
                      {formatIDR(guest.totalSpent)}
                    </div>
                  </div>
                  <div className="bg-white border divide-warm-200 rounded-2xl p-3.5 text-center shadow-xs">
                    <span className="text-[11px] text-warm-400 block mb-1">Total Bookings</span>
                    <div className="font-bold text-brand-950 text-base">
                      {guest.totalBookings}
                    </div>
                  </div>
                  <div className="bg-white border divide-warm-200 rounded-2xl p-3.5 text-center shadow-xs">
                    <span className="text-[11px] text-warm-400 block mb-1">Completed Stays</span>
                    <div className="font-bold text-brand-950 text-base">
                      {guest.completedBookings}
                    </div>
                  </div>
                </div>
              </div>

              {/* Internal Staff Notes */}
              <div className="bg-white rounded-2xl border divide-warm-200 p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-warm-600 uppercase tracking-wider">
                    Staff Internal Notes
                  </h3>
                  {isSaved && (
                    <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      Saved
                    </span>
                  )}
                </div>
                <form onSubmit={handleSaveNotes} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Add private staff notes (e.g. VIP guest, dietary preferences, room preferences)..."
                    className="w-full p-3 text-xs bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 placeholder-warm-400"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 rounded-xl transition-colors cursor-pointer shadow-xs"
                    >
                      Save Notes
                    </button>
                  </div>
                </form>
              </div>

              {/* Booking History */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider">
                    Reservation History ({guest.bookings.length})
                  </h3>
                  <Link
                    to="/admin/bookings"
                    className="text-xs font-semibold text-brand-600 hover:text-brand-900 transition-colors"
                  >
                    View All Bookings →
                  </Link>
                </div>

                {guest.bookings.length === 0 ? (
                  <div className="text-xs text-warm-500 italic bg-warm-50 rounded-xl p-4 border divide-warm-200/80 text-center">
                    No reservations found for this guest.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {guest.bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="bg-white border divide-warm-200 rounded-2xl p-4 space-y-2.5 hover:border-warm-300 transition-colors shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <Link
                            to={`/admin/bookings/${booking.id}`}
                            className="font-mono text-xs font-bold text-brand-600 hover:underline"
                          >
                            {booking.bookingNumber}
                          </Link>
                          <div className="flex items-center gap-1.5">
                            <BookingStatusBadge status={booking.status} />
                            <PaymentStatusBadge status={booking.paymentStatus} />
                          </div>
                        </div>

                        <div className="text-xs">
                          <div className="font-semibold text-brand-950">
                            {booking.accommodationName} — {booking.unitName}
                          </div>
                          <div className="text-warm-500 text-[11px] mt-0.5">
                            {booking.checkIn} → {booking.checkOut} ({booking.nights} nights)
                          </div>
                        </div>

                        <div className="pt-2 border-t border-warm-100 flex items-center justify-between text-xs">
                          <span className="text-warm-400">Total Paid/Due:</span>
                          <span className="font-mono font-bold text-brand-950">
                            {formatIDR(booking.grandTotal)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-warm-100 bg-warm-50/50 flex items-center justify-between shrink-0">
              <span className="text-xs text-warm-500">
                Total Stays: <strong className="text-brand-950">{guest.totalBookings}</strong>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold bg-white hover:bg-warm-100 text-warm-700 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
