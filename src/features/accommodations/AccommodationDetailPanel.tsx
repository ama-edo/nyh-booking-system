/**
 * AccommodationDetailPanel — Phase 3.6 Accommodation Management.
 *
 * Slide-over panel displaying comprehensive property details:
 * - Cover image and gallery
 * - Property details (type, location, address, starting price, description)
 * - Amenities list
 * - Associated Units list with status and capacity
 * - Property status toggle (Active / Maintenance / Inactive)
 * - Deep links to public view and Unit Management
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { formatIDR } from '@/utils/currency';
import type { AdminAccommodationRow } from '@/types/admin';
import type { AccommodationStatus, AccommodationType } from '@/types/accommodation';

interface AccommodationDetailPanelProps {
  accommodation: AdminAccommodationRow | null;
  onClose: () => void;
  onStatusChange: (id: string, newStatus: AccommodationStatus) => void;
  onEdit?: (accommodation: AdminAccommodationRow) => void;
  onDelete?: (id: string) => Promise<void>;
}

const typeLabels: Record<AccommodationType, string> = {
  private_room: 'Private Room / Studio',
  villa: 'Private Villa',
  dormitory: 'Student Dormitory',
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

export function AccommodationDetailPanel({
  accommodation,
  onClose,
  onStatusChange,
  onEdit,
  onDelete,
}: AccommodationDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
    if (accommodation) {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-close-btn]')?.focus();
    }
  }, [accommodation?.id]);

  const isOpen = accommodation !== null;
  const coverImage = accommodation?.images?.[0] || '/images/category-private-room.jpg';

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
        aria-label={accommodation ? `${accommodation.name} details` : 'Accommodation details'}
        className={[
          'fixed top-0 right-0 h-full w-full max-w-135 bg-white shadow-modal z-40',
          'flex flex-col transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {accommodation && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 py-4.5 border-b border-warm-100 shrink-0 bg-white">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs text-warm-400 font-semibold uppercase tracking-wider">
                    {accommodation.id}
                  </span>
                  <StatusBadge status={accommodation.status} />
                </div>
                <h2 className="text-lg font-bold text-brand-950 leading-tight">
                  {accommodation.name}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(accommodation)}
                    className="p-2 rounded-xl text-warm-500 hover:text-brand-900 hover:bg-warm-100 transition-colors cursor-pointer"
                    title="Edit property details"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                )}
                <a
                  href={`/accommodations/${accommodation.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl text-warm-500 hover:text-brand-900 hover:bg-warm-100 transition-colors"
                  title="Preview on public site"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                </a>
                <button
                  data-close-btn
                  onClick={onClose}
                  className="p-2 rounded-xl text-warm-500 hover:text-brand-950 hover:bg-warm-100 transition-colors"
                  aria-label="Close accommodation details"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Cover Image */}
              <div className="relative rounded-2xl overflow-hidden border divide-warm-200/80 shadow-xs h-48 bg-warm-100">
                <img
                  src={coverImage}
                  alt={accommodation.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-brand-950/75 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                  {typeLabels[accommodation.type]}
                </div>
                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-brand-950 text-xs font-bold px-2.5 py-1 rounded-lg shadow-xs">
                  {formatIDR(accommodation.startingPrice)} / night
                </div>
              </div>

              {/* Status Management Quick Switch */}
              <div className="bg-warm-50/80 rounded-2xl border divide-warm-200/90 p-4">
                <label className="block text-xs font-semibold text-warm-600 uppercase tracking-wide mb-2.5">
                  Property Operational Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['active', 'maintenance', 'inactive'] as AccommodationStatus[]).map((s) => {
                    const isCurrent = accommodation.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onStatusChange(accommodation.id, s)}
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

              {/* General Property Info */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-3">
                  Property Overview
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-white border divide-warm-200 rounded-2xl p-4">
                  <div>
                    <span className="text-xs text-warm-400 block mb-0.5">Location</span>
                    <span className="text-sm font-medium text-brand-950 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-warm-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      {accommodation.location}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-warm-400 block mb-0.5">Starting Price</span>
                    <span className="text-sm font-bold text-brand-950 font-mono">
                      {formatIDR(accommodation.startingPrice)}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-warm-400 block mb-0.5">Total Units</span>
                    <span className="text-sm font-medium text-brand-950">
                      {accommodation.unitCount} {accommodation.unitCount === 1 ? 'Unit' : 'Units'}
                      <span className="text-xs text-emerald-600 ml-1.5 font-normal">
                        ({accommodation.activeUnitCount} active)
                      </span>
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-warm-400 block mb-0.5">Total Capacity</span>
                    <span className="text-sm font-medium text-brand-950">
                      {accommodation.totalCapacity} Guests max
                    </span>
                  </div>

                  {accommodation.address && (
                    <div className="col-span-2 pt-2 border-t border-warm-100">
                      <span className="text-xs text-warm-400 block mb-0.5">Full Address</span>
                      <span className="text-xs text-warm-700 font-normal">
                        {accommodation.address}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2">
                  Description
                </h3>
                <p className="text-xs leading-relaxed text-warm-700 bg-warm-50/60 rounded-2xl p-4 border divide-warm-200/80">
                  {accommodation.description}
                </p>
              </div>

              {/* Amenities */}
              {accommodation.amenities && accommodation.amenities.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider mb-2.5">
                    Property Amenities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {accommodation.amenities.map((amenity) => (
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

              {/* Units Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-warm-500 uppercase tracking-wider">
                    Associated Units ({accommodation.units.length})
                  </h3>
                  <Link
                    to={`/admin/units?accommodationId=${accommodation.id}`}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-900 transition-colors flex items-center gap-1"
                  >
                    Open in Unit Management
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                </div>

                {accommodation.units.length === 0 ? (
                  <div className="text-xs text-warm-500 italic bg-warm-50 rounded-xl p-4 border divide-warm-200/80 text-center">
                    No units currently registered for this property.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {accommodation.units.map((unit) => (
                      <div
                        key={unit.id}
                        className="bg-white border divide-warm-200 rounded-xl p-3.5 flex items-center justify-between gap-3 hover:border-warm-300 transition-colors shadow-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-brand-950 text-sm">
                              {unit.name}
                            </span>
                            <StatusBadge status={unit.status} />
                          </div>
                          <div className="text-xs text-warm-500 mt-0.5">
                            Capacity: {unit.capacity} {unit.capacity === 1 ? 'guest' : 'guests'}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono text-sm font-bold text-brand-950">
                            {formatIDR(unit.pricePerNight)}
                          </div>
                          <div className="text-[11px] text-warm-400">/ night</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-warm-100 bg-warm-50/50 flex flex-col gap-3 shrink-0">
              {isConfirmingDelete ? (
                <div className="p-3 bg-danger-50 border border-danger-200 rounded-xl space-y-2">
                  <p className="text-xs font-semibold text-danger-900">
                    Are you sure you want to delete &quot;{accommodation.name}&quot;?
                  </p>
                  <p className="text-[11px] text-danger-700">
                    This action will also permanently delete all units associated with this property.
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
                          await onDelete(accommodation.id);
                          setIsConfirmingDelete(false);
                          onClose();
                        } finally {
                          setIsDeleting(false);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-danger-500 hover:bg-danger-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                    >
                      {isDeleting ? 'Deleting...' : 'Yes, Delete Property'}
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
                        onClick={() => onEdit(accommodation)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-brand-900 hover:bg-brand-950 rounded-xl shadow-xs transition-colors cursor-pointer"
                      >
                        Edit Property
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
