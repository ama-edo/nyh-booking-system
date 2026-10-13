/**
 * AddUnitModal — Phase 3.7 Unit Management.
 *
 * Accessible modal dialog to register a new bookable unit under an existing property.
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui';
import { useAdminAccommodations } from '@/hooks/useAdminAccommodations';
import type { AccommodationType } from '@/types/accommodation';
import type { CreateUnitInput } from '@/services/adminUnitService';

interface AddUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateUnitInput) => Promise<void>;
  defaultAccommodationId?: string;
}

export function AddUnitModal({
  isOpen,
  onClose,
  onSubmit,
  defaultAccommodationId,
}: AddUnitModalProps) {
  const { accommodations } = useAdminAccommodations();
  const [accommodationId, setAccommodationId] = useState(
    defaultAccommodationId || '',
  );

  useEffect(() => {
    if (!accommodationId && accommodations?.[0]?.id) {
      setAccommodationId(defaultAccommodationId || accommodations[0].id);
    }
  }, [accommodations, defaultAccommodationId, accommodationId]);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccommodationType>('private_room');
  const [capacity, setCapacity] = useState('2');
  const [pricePerNight, setPricePerNight] = useState('450000');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a unit name.');
      return;
    }
    const capNum = parseInt(capacity, 10);
    if (isNaN(capNum) || capNum < 1) {
      setError('Capacity must be at least 1 guest.');
      return;
    }
    const priceNum = parseInt(pricePerNight, 10);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid nightly rate.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSubmit({
        accommodationId,
        name: name.trim(),
        type,
        capacity: capNum,
        pricePerNight: priceNum,
        description: description.trim() || 'A comfortable, fully furnished unit in Bali.',
      });
      setName('');
      setDescription('');
      onClose();
    } catch {
      setError('Failed to create unit. Please try again.');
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
          aria-labelledby="unit-modal-title"
          className="bg-white rounded-3xl border divide-warm-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-warm-100 bg-warm-50/50">
            <div>
              <h2 id="unit-modal-title" className="text-lg font-bold text-brand-950">
                Add New Unit
              </h2>
              <p className="text-xs text-warm-500 mt-0.5">
                Create a new bookable room, suite, or dorm room under a property.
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

            {/* Parent Property */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Parent Property *
              </label>
              <select
                value={accommodationId}
                onChange={(e) => setAccommodationId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              >
                {(accommodations ?? []).map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Unit Name */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Unit Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Deluxe Terrace Studio — King"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Category & Capacity */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Category *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AccommodationType)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                >
                  <option value="private_room">Private Room / Studio</option>
                  <option value="villa">Private Villa</option>
                  <option value="dormitory">Student Dormitory</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Max Capacity (Guests) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="20"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                />
              </div>
            </div>

            {/* Nightly Rate */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Nightly Rate (IDR) *
              </label>
              <input
                type="number"
                required
                min="50000"
                step="50000"
                value={pricePerNight}
                onChange={(e) => setPricePerNight(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 font-mono"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details on bed configuration, view, or amenities..."
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Modal Actions */}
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
                {isSubmitting ? 'Saving Unit...' : 'Save Unit'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
