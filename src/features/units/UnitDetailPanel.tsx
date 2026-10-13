/**
 * UnitDetailPanel — Phase 3.7 Unit Management.
 *
 * Slide-over panel displaying:
 * - Unit cover image & specs (capacity, category)
 * - Parent Property information & link
 * - Real-time operational status switcher (Active / Maintenance / Inactive)
 * - Inline nightly rate editor with instant optimistic update
 * - Current active reservation card (if occupied) with guest name and link to Booking Detail
 * - Unit amenities
 * - Quick jump to Booking Calendar
 */

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminUnitRow } from '@/types/admin';
import type { AccommodationStatus, AccommodationType } from '@/types/accommodation';

interface UnitDetailPanelProps {
  unit: AdminUnitRow | null;
  onClose: () => void;
  onStatusChange: (unitId: string, newStatus: AccommodationStatus) => void;
  onPriceChange: (unitId: string, newPrice: number) => void;
  onEdit?: (unit: AdminUnitRow) => void;
  onDelete?: (unitId: string) => Promise<void>;
}

const typeLabels: Record<AccommodationType, string> = {
  private_room: 'Private Studio',
  villa: 'Private Villa',
  dormitory: 'Dormitory',
};

function StatusBadge({ status }: { status: AccommodationStatus }) {
  if (status === 'active') {
    return <Badge variant="success">Active</Badge>;
  }
  if (status === 'maintenance') {
    return <Badge variant="warning">Maintenance</Badge>;
  }
  return <Badge variant="neutral">Inactive</Badge>;
}

export function UnitDetailPanel({
  unit,
  onClose,
  onStatusChange,
  onPriceChange,
  onEdit,
  onDelete,
}: UnitDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [priceInput, setPriceInput] = useState('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (unit) {
      setPriceInput(String(unit.pricePerNight));
      setIsEditingPrice(false);
    }
  }, [unit?.id, unit?.pricePerNight]);

  // Close on Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Focus close button on open
  useEffect(() => {
    if (unit) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [unit?.id]);

  const isOpen = unit !== null;
  const coverImage = unit?.images?.[0] || '/images/category-private-room.jpg';

  function handleSavePrice(e: React.FormEvent) {
    e.preventDefault();
    if (!unit) return;
    const parsed = parseInt(priceInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      onPriceChange(unit.id, parsed);
      setIsEditingPrice(false);
    }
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
        aria-label={unit ? `${unit.name} details` : 'Unit details'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-135 bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {unit && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4.5 border-b border-warm-100 shrink-0 bg-white">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs text-warm-400 font-semibold uppercase tracking-wider">
                    {unit.id}
                  </span>
                  <StatusBadge status={unit.status} />
                  {unit.isOccupied ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Occupied
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Vacant
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-brand-950 leading-tight">
                  {unit.name}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(unit)}
                    className="p-2 rounded-xl text-warm-500 hover:text-brand-900 hover:bg-warm-100 transition-colors cursor-pointer"
                    title="Edit unit details"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                )}
                <Link
                  to="/admin/calendar"
                  className="p-2 rounded-xl text-warm-500 hover:text-brand-900 hover:bg-warm-100 transition-colors"
                  title="View on Booking Calendar"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                  </svg>
                </Link>
                <button
                  data-close-btn
                  onClick={onClose}
                  className="p-2 rounded-xl text-warm-500 hover:text-brand-950 hover:bg-warm-100 transition-colors"
                  aria-label="Close unit details"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Cover Image & Category Tag */}
              <div className="relative rounded-2xl overflow-hidden border divide-warm-200/80 shadow-xs h-44 bg-warm-100">
                <img
                  src={coverImage}
                  alt={unit.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-brand-950/80 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                  {typeLabels[unit.type]}
                </div>
                <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs text-brand-950 text-xs font-mono font-bold px-2.5 py-1 rounded-lg shadow-xs">
                  {formatIDR(unit.pricePerNight)} / night
                </div>
              </div>

              {/* Parent Property Banner */}
              <div className="bg-brand-50/70 border border-brand-200/80 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 block mb-0.5">
                    Parent Property
                  </span>
                  <div className="font-bold text-brand-950 text-sm">
                    {unit.accommodationName}
                  </div>
                  <div className="text-xs text-warm-500 flex items-center gap-1 mt-0.5">
                    <svg className="w-3.5 h-3.5 text-warm-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                    <span>{unit.accommodationLocation}</span>
                  </div>
                </div>

                <Link
                  to={`/admin/accommodations/${unit.accommodationId}`}
                  className="px-3 py-1.5 text-xs font-semibold bg-white text-brand-700 hover:text-brand-900 border border-brand-200 rounded-xl transition-colors shadow-xs"
                >
                  View Property →
                </Link>
              </div>

              {/* Status Switcher */}
              <div className="bg-warm-50/80 rounded-2xl border divide-warm-200/90 p-4">
                <label className="block text-xs font-semibold text-warm-600 uppercase tracking-wide mb-2.5">
                  Unit Operational Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['active', 'maintenance', 'inactive'] as AccommodationStatus[]).map((s) => {
                    const isCurrent = unit.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onStatusChange(unit.id, s)}
                        className={[
                          'py-1.5 px-3 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer border',
                          isCurrent
                            ? s === 'active'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                              : s === 'maintenance'
                                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                                : 'bg-warm-600 text-white border-warm-700 shadow-xs'
                            : 'bg-white text-warm-700 divide-warm-200 hover:bg-warm-100',
                        ].join(' ')}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nightly Rate Management */}
              <div className="bg-white rounded-2xl border divide-warm-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-warm-600 uppercase tracking-wider">
                    Nightly Rate (IDR)
                  </span>
                  {!isEditingPrice && (
                    <button
                      type="button"
                      onClick={() => setIsEditingPrice(true)}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-900 cursor-pointer"
                    >
                      Change Rate
                    </button>
                  )}
                </div>

                {isEditingPrice ? (
                  <form onSubmit={handleSavePrice} className="space-y-3 pt-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="1000"
                        min="50000"
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="flex-1 px-3 py-1.5 text-sm bg-warm-50 border border-warm-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-brand-950 font-bold"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 rounded-xl cursor-pointer shadow-xs"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPriceInput(String(unit.pricePerNight));
                          setIsEditingPrice(false);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-warm-600 hover:bg-warm-100 rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-brand-950">
                      {formatIDR(unit.pricePerNight)}
                    </span>
                    <span className="text-xs text-warm-400">per night</span>
                  </div>
                )}
              </div>

              {/* Active Occupancy Card */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2.5">
                  Occupancy & Reservation Status
                </h3>
                {unit.isOccupied && unit.currentBooking ? (
                  <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                        <span className="font-bold text-amber-950 text-sm">
                          Guest In-House
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                        {unit.currentBooking.bookingNumber}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs pt-1 border-t border-amber-200/60">
                      <div>
                        <span className="text-amber-700 block text-[11px]">Guest Name</span>
                        <span className="font-semibold text-amber-950">
                          {unit.currentBooking.guestName}
                        </span>
                      </div>
                      <div>
                        <span className="text-amber-700 block text-[11px]">Stay Duration</span>
                        <span className="font-medium text-amber-950">
                          {unit.currentBooking.checkIn} → {unit.currentBooking.checkOut}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Link
                        to={`/admin/bookings/${unit.currentBooking.bookingId}`}
                        className="text-xs font-bold text-amber-900 hover:text-amber-950 hover:underline flex items-center gap-1"
                      >
                        View Full Reservation Details →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-emerald-950 text-xs">
                        Unit is currently vacant
                      </div>
                      <div className="text-[11px] text-emerald-700 mt-0.5">
                        Ready and available for new guest bookings.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2">
                  Unit Description
                </h3>
                <p className="text-xs leading-relaxed text-warm-700 bg-warm-50/60 rounded-2xl p-4 border divide-warm-200/80">
                  {unit.description}
                </p>
              </div>

              {/* Amenities */}
              {unit.amenities && unit.amenities.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2.5">
                    Unit Amenities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {unit.amenities.map((amenity) => (
                      <span
                        key={amenity.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-warm-100/80 text-brand-950 rounded-xl text-xs font-medium border divide-warm-200/60"
                      >
                        {amenity.icon && <span>{amenity.icon}</span>}
                        <span>{amenity.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-warm-100 bg-warm-50/50 flex flex-col gap-3 shrink-0">
              {isConfirmingDelete ? (
                <div className="p-3 bg-danger-50 border border-danger-200 rounded-xl space-y-2">
                  <p className="text-xs font-semibold text-danger-900">
                    Are you sure you want to delete &quot;{unit.name}&quot;?
                  </p>
                  <p className="text-[11px] text-danger-700">
                    This unit will be permanently removed from {unit.accommodationName}.
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setIsConfirmingDelete(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-warm-700 bg-white hover:bg-warm-100 rounded-lg border divide-warm-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={async () => {
                        if (!onDelete) return;
                        try {
                          setIsDeleting(true);
                          await onDelete(unit.id);
                          setIsConfirmingDelete(false);
                          onClose();
                        } finally {
                          setIsDeleting(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-danger-500 hover:bg-danger-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                    >
                      {isDeleting ? 'Deleting...' : 'Yes, Delete Unit'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => setIsConfirmingDelete(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-danger-600 hover:text-danger-700 hover:bg-danger-50 rounded-xl border border-danger-200/60 transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      Delete
                    </button>
                  )}
                  <div className="flex items-center gap-2 ml-auto">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(unit)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-950 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        Edit Unit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-semibold bg-white hover:bg-warm-100 text-warm-700 border divide-warm-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
