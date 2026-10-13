/**
 * EditAccommodationModal — Edit existing property details.
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui';
import type { AccommodationType, AccommodationStatus } from '@/types/accommodation';
import type { AdminAccommodationRow } from '@/types/admin';
import type { CreateAccommodationInput } from '@/services/adminAccommodationService';

interface EditAccommodationModalProps {
  isOpen: boolean;
  accommodation: AdminAccommodationRow | null;
  onClose: () => void;
  onSubmit: (id: string, data: Partial<CreateAccommodationInput>) => Promise<void>;
}

export function EditAccommodationModal({
  isOpen,
  accommodation,
  onClose,
  onSubmit,
}: EditAccommodationModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccommodationType>('private_room');
  const [location, setLocation] = useState('Ubud, Bali');
  const [address, setAddress] = useState('');
  const [startingPrice, setStartingPrice] = useState('500000');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<AccommodationStatus>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (accommodation) {
      setName(accommodation.name);
      setType(accommodation.type);
      setLocation(accommodation.location);
      setAddress(accommodation.address || '');
      setStartingPrice(String(accommodation.startingPrice));
      setDescription(accommodation.description || '');
      setStatus(accommodation.status);
      setError(null);
    }
  }, [accommodation]);

  if (!isOpen || !accommodation) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a property name.');
      return;
    }
    const priceNum = parseInt(startingPrice, 10);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid starting price.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onSubmit(accommodation!.id, {
        name: name.trim(),
        type,
        location: location.trim(),
        address: address.trim() || undefined,
        startingPrice: priceNum,
        description: description.trim(),
        status,
      });
      onClose();
    } catch {
      setError('Failed to update property. Please try again.');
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
          aria-labelledby="edit-acc-modal-title"
          className="bg-white rounded-3xl border divide-warm-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-warm-100 bg-warm-50/50">
            <div>
              <h2 id="edit-acc-modal-title" className="text-lg font-bold text-brand-950">
                Edit Property
              </h2>
              <p className="text-xs text-warm-500 mt-0.5">
                Update accommodation details, category, and pricing.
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

            {/* Property Name */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Property Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bamboo Garden Studio"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
              />
            </div>

            {/* Category Type & Status */}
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
                  Status *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AccommodationStatus)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Location & Starting Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Area / Region *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Ubud, Bali"
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                  Starting Rate (IDR) *
                </label>
                <input
                  type="number"
                  required
                  min="50000"
                  step="1000"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950 font-mono"
                />
              </div>
            </div>

            {/* Full Street Address */}
            <div>
              <label className="block text-xs font-semibold text-warm-700 uppercase tracking-wide mb-1.5">
                Full Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Jl. Raya Ubud No. 45, Gianyar"
                className="w-full px-3.5 py-2.5 text-sm bg-warm-50 border divide-warm-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-950"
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
                placeholder="Describe this property, atmosphere, surroundings..."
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
                {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
