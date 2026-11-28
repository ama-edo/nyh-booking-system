/**
 * AccommodationGallery — Phase 2.4
 *
 * Image gallery component for the Accommodation Detail Page:
 *   - Responsive grid: large featured photo + grid of additional photos
 *   - Interactive active image selection
 *   - Fallback image handling
 */

import { useState } from 'react';

interface AccommodationGalleryProps {
  name: string;
  images: string[];
}

export function AccommodationGallery({ name, images }: AccommodationGalleryProps) {
  const displayImages = images.length > 0 ? images : ['/images/category-private-room.jpg'];
  const [selectedIndex, setSelectedIndex] = useState(0);

  const activeImage = displayImages[selectedIndex] ?? displayImages[0];

  return (
    <div className="flex flex-col gap-3">
      {/* Main Large Image */}
      <div className="relative aspect-video md:aspect-6/2 rounded-3xl overflow-hidden bg-warm-100 shadow-sm border divide-warm-200">
        <img
          src={activeImage}
          alt={`${name} - View ${selectedIndex + 1}`}
          className="w-full h-full! object-cover transition-opacity duration-300"
          fetchPriority="high"
        />

        {/* Image count pill */}
        <div className="absolute bottom-4 right-4 bg-brand-950/70 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          <span>
            {selectedIndex + 1} / {displayImages.length}
          </span>
        </div>
      </div>

      {/* Thumbnails Row (if > 1 image) */}
      {displayImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={[
                'relative w-24 h-16 md:w-28 md:h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer',
                selectedIndex === idx
                  ? 'border-gold-500 ring-2 ring-gold-400/30'
                  : 'border-transparent opacity-70 hover:opacity-100',
              ].join(' ')}
              aria-label={`Show image ${idx + 1} of ${name}`}
            >
              <img
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
