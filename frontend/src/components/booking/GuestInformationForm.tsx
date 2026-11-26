/**
 * GuestInformationForm — Phase 2.6
 *
 * Collects guest information for the booking:
 *   - Full Name
 *   - Email address
 *   - Phone number
 *   - Country of residence
 *   - Estimated arrival time
 *   - Special requests (optional)
 *
 * Implements real-time validation and clear inline error messaging.
 */

import { useState, type FormEvent } from 'react';
import type { GuestFormData } from '@/types/guest';
import { Button } from '@/components/ui/Button';

export interface BookingGuestDetails extends GuestFormData {
  estimatedArrival?: string;
}

interface GuestInformationFormProps {
  initialData?: Partial<BookingGuestDetails>;
  onSubmit: (data: BookingGuestDetails) => void;
  onBack?: () => void;
}

const COUNTRIES = [
  'Indonesia',
  'Australia',
  'Singapore',
  'Malaysia',
  'United States',
  'United Kingdom',
  'Germany',
  'France',
  'Netherlands',
  'Japan',
  'South Korea',
  'China',
  'Canada',
  'New Zealand',
  'Other',
];

const ARRIVAL_TIMES = [
  'I am not sure yet',
  '14:00 - 16:00 (Standard check-in)',
  '16:00 - 18:00',
  '18:00 - 20:00',
  '20:00 - 22:00 (Late arrival)',
  'After 22:00 (Night arrival)',
];

export function GuestInformationForm({
  initialData,
  onSubmit,
  onBack,
}: GuestInformationFormProps) {
  const [formData, setFormData] = useState<BookingGuestDetails>({
    fullName: initialData?.fullName ?? '',
    email: initialData?.email ?? '',
    phone: initialData?.phone ?? '',
    country: initialData?.country ?? 'Indonesia',
    estimatedArrival: initialData?.estimatedArrival ?? ARRIVAL_TIMES[0],
    specialRequests: initialData?.specialRequests ?? '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function validate(data: BookingGuestDetails): Record<string, string> {
    const errs: Record<string, string> = {};

    if (!data.fullName.trim()) {
      errs.fullName = 'Full name is required';
    } else if (data.fullName.trim().length < 3) {
      errs.fullName = 'Name must be at least 3 characters';
    }

    if (!data.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!data.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!/^[+0-9\s-]{8,20}$/.test(data.phone.trim())) {
      errs.phone = 'Please enter a valid phone number (min 8 digits)';
    }

    if (!data.country.trim()) {
      errs.country = 'Country is required';
    }

    return errs;
  }

  function handleBlur(field: keyof BookingGuestDetails) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const currentErrors = validate(formData);
    setErrors((prev) => ({
      ...prev,
      [field]: currentErrors[field] || '',
    }));
  }

  function handleChange(field: keyof BookingGuestDetails, value: string) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    if (touched[field]) {
      const currentErrors = validate(updated);
      setErrors((prev) => ({
        ...prev,
        [field]: currentErrors[field] || '',
      }));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate(formData);
    setErrors(validationErrors);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      country: true,
    });

    if (Object.keys(validationErrors).length === 0) {
      onSubmit(formData);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-3xl p-6 md:p-8 border border-warm-200 shadow-xs space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-brand-950">Primary Guest Details</h2>
        <p className="text-xs text-warm-600 mt-1">
          Please enter your details as they appear on your government-issued ID / passport.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full Name */}
        <div className="space-y-1.5 md:col-span-2">
          <label htmlFor="fullName" className="block text-xs font-semibold text-brand-950">
            Full Name <span className="text-danger-500">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            placeholder="e.g. John Doe"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            className={[
              'w-full px-4 py-3 rounded-xl border text-sm placeholder-warm-400 focus:outline-none transition-all',
              errors.fullName && touched.fullName
                ? 'border-danger-400 bg-danger-50/20 focus:ring-2 focus:ring-danger-400'
                : 'border-warm-200 bg-white focus:ring-2 focus:ring-brand-500',
            ].join(' ')}
          />
          {errors.fullName && touched.fullName && (
            <p className="text-xs text-danger-600 font-medium">{errors.fullName}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-semibold text-brand-950">
            Email Address <span className="text-danger-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="john@example.com"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            className={[
              'w-full px-4 py-3 rounded-xl border text-sm placeholder-warm-400 focus:outline-none transition-all',
              errors.email && touched.email
                ? 'border-danger-400 bg-danger-50/20 focus:ring-2 focus:ring-danger-400'
                : 'border-warm-200 bg-white focus:ring-2 focus:ring-brand-500',
            ].join(' ')}
          />
          <p className="text-2xs text-warm-500">Booking confirmation will be sent here.</p>
          {errors.email && touched.email && (
            <p className="text-xs text-danger-600 font-medium">{errors.email}</p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-xs font-semibold text-brand-950">
            Phone / WhatsApp Number <span className="text-danger-500">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="+62 812 3456 7890"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            className={[
              'w-full px-4 py-3 rounded-xl border text-sm placeholder-warm-400 focus:outline-none transition-all',
              errors.phone && touched.phone
                ? 'border-danger-400 bg-danger-50/20 focus:ring-2 focus:ring-danger-400'
                : 'border-warm-200 bg-white focus:ring-2 focus:ring-brand-500',
            ].join(' ')}
          />
          <p className="text-2xs text-warm-500">For stay coordination and check-in support.</p>
          {errors.phone && touched.phone && (
            <p className="text-xs text-danger-600 font-medium">{errors.phone}</p>
          )}
        </div>

        {/* Country of Residence */}
        <div className="space-y-1.5">
          <label htmlFor="country" className="block text-xs font-semibold text-brand-950">
            Country of Residence <span className="text-danger-500">*</span>
          </label>
          <select
            id="country"
            required
            value={formData.country}
            onChange={(e) => handleChange('country', e.target.value)}
            onBlur={() => handleBlur('country')}
            className="w-full px-4 py-3 rounded-xl border border-warm-200 text-sm text-brand-950 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all cursor-pointer"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Estimated Arrival Time */}
        <div className="space-y-1.5">
          <label htmlFor="estimatedArrival" className="block text-xs font-semibold text-brand-950">
            Estimated Arrival Time
          </label>
          <select
            id="estimatedArrival"
            value={formData.estimatedArrival}
            onChange={(e) => handleChange('estimatedArrival', e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-warm-200 text-sm text-brand-950 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all cursor-pointer"
          >
            {ARRIVAL_TIMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Special Requests */}
        <div className="space-y-1.5 md:col-span-2">
          <div className="flex justify-between items-center">
            <label htmlFor="specialRequests" className="block text-xs font-semibold text-brand-950">
              Special Requests <span className="text-warm-400 font-normal">(Optional)</span>
            </label>
            <span className="text-2xs text-warm-400">
              {formData.specialRequests?.length ?? 0} / 500
            </span>
          </div>
          <textarea
            id="specialRequests"
            rows={3}
            maxLength={500}
            placeholder="Early check-in request, quiet room, extra towels, airport pickup inquiry, etc."
            value={formData.specialRequests}
            onChange={(e) => handleChange('specialRequests', e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-warm-200 text-sm placeholder-warm-400 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
          />
          <p className="text-2xs text-warm-500">
            Special requests cannot be guaranteed, but the property will do its best to accommodate.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-4 border-t border-warm-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Back to Room Details
          </Button>
        ) : (
          <div />
        )}

        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto min-w-48">
          Continue to Review & Summary →
        </Button>
      </div>
    </form>
  );
}
