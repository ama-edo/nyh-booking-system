/**
 * HomePage — Phase 2.2
 *
 * Sections:
 *   1. HeroSection — full-width image with headline + SearchWidget
 *   2. CategorySection — 3 accommodation type cards
 *   3. FeaturedSection — 4 accommodation cards
 *   4. BenefitsSection — 4 reasons to book
 *   5. CtaBanner — bottom promotional call to action
 */

import { Link } from 'react-router-dom';
import { AccommodationCard } from '@/components/accommodations/AccommodationCard';
import { SearchWidget } from '@/components/shared/SearchWidget';
import { ACCOMMODATION_TYPE_LABELS } from '@/types/accommodation';
import type { AccommodationType } from '@/types/accommodation';
import { useFeaturedAccommodations } from '@/hooks/useAccommodations';

// ---- Section: Hero ----
function HeroSection() {
  return (
    <section
      aria-label="Hero — Find your perfect stay in Bali"
      className="relative min-h-[88vh] flex items-center"
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/nyh-canggu.jpg"
          alt="Luxury Bali accommodation — infinity pool with rice terrace views"
          className="w-full h-full! object-cover"
          fetchPriority="high"
        />
        {/* Gradient overlay — bottom-heavy so search widget reads clearly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(13,38,48,0.35) 0%, rgb(13 38 48 / 41%) 40%, rgba(13,38,48,0.70) 100%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="container-site relative z-10 w-full py-20">
        <div className="max-w-3xl">
          {/* Headline */}
          <h1 className="text-white! font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 drop-shadow-lg">
            Your perfect
            <br />
            <span
              style={{
                background: 'linear-gradient(90deg, #c8902a, #e8b23a)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Bali stay awaits.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-white/85 text-lg md:text-xl lg:text-[16px] mb-10! max-w-lg leading-relaxed drop-shadow">
            Private rooms, luxury villas, and student dormitories - all in one place.
            Book direct and save.
          </p>
        </div>

        {/* Search widget — overlaid at bottom */}
        <div className="max-w-full">
          <SearchWidget variant="hero" />
        </div>

        {/* Quick stats */}
        {/* <div className="flex flex-wrap gap-6 mt-8">
          {[
            { value: '50+', label: 'Accommodations' },
            { value: '3', label: 'Property types' },
            { value: '4.9★', label: 'Average rating' },
          ].map(({ value, label }) => (
            <div key={label} className="text-white/90">
              <div className="text-2xl font-bold text-white">{value}</div>
              <div className="text-sm text-white/70">{label}</div>
            </div>
          ))}
        </div> */}
      </div>
    </section>
  );
}

// ---- Section: Categories ----

interface CategoryCardProps {
  type: AccommodationType;
  image: string;
  description: string;
  startingFrom: string;
  highlight: string;
}

function CategoryCard({ type, image, description, startingFrom }: CategoryCardProps) {
  return (
    <Link
      to={`/accommodations?type=${type}`}
      className="group relative rounded-2xl overflow-hidden aspect-square flex flex-col justify-end cursor-pointer"
      aria-label={`Browse ${ACCOMMODATION_TYPE_LABELS[type]}`}
    >
      {/* Background image */}
      <img
        src={image}
        alt={ACCOMMODATION_TYPE_LABELS[type]}
        className="absolute inset-0 w-full h-full! object-cover group-hover:scale-105 transition-transform duration-500"
        loading="lazy"
      />
      {/* Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(13,38,48,0.90) 0%, rgba(13,38,48,0.2) 60%, transparent 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 p-5">
        {/* Highlight badge */}
        {/* <span className="inline-block text-xs font-semibold text-gold-500 bg-gold-500/15 border border-gold-500/30 px-2.5 py-1 rounded-full mb-3">
          {highlight}
        </span> */}
        <h3 className="text-white! font-bold text-xl mb-1">{ACCOMMODATION_TYPE_LABELS[type]}</h3>
        <p className="text-white! text-sm mb-3 leading-relaxed">{description}</p>
        <div className="flex items-center justify-between">
          <span className="text-white/60 text-xs">From <strong className="text-white">{startingFrom}/night</strong></span>
          <span className="flex items-center gap-1 text-gold-500 text-sm font-semibold group-hover:gap-2 transition-all">
            {/* Browse */}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}

function CategorySection() {
  const { data: accommodations = [], isLoading, isError } =
    useFeaturedAccommodations();
  const categories: CategoryCardProps[] = [
    {
      type: 'private_room',
      image: '/images/category-private-room.jpg',
      description: 'Modern studios and private rooms with your own space and comfort.',
      startingFrom: 'Rp 0',
      highlight: '🏠 Private & Cozy',
    },
    {
      type: 'villa',
      image: '/images/category-villa.jpg',
      description: 'Exclusive villas with private pools and stunning Bali scenery.',
      startingFrom: 'Rp 0',
      highlight: '✨ Luxury Experience',
    },
    {
      type: 'dormitory',
      image: '/images/category-dormitory.jpg',
      description: 'Social dormitories for students, nomads, and long-stay travelers.',
      startingFrom: 'Rp 0',
      highlight: '🎒 Budget Friendly',
    },
  ];


  const categoriesWithPrice = categories.map((category) => {
    const accommodation = accommodations.find(
      (item) => item.type === category.type
    );

    return {
      ...category,
      startingFrom: accommodation
        ? `Rp ${accommodation.startingPrice.toLocaleString('id-ID')}`
        : 'Harga belum tersedia',
    };
  });

  // if (isLoading) {
  //   return <div></div>;
  // }

  if (isError) {
    return <div>Gagal memuat kategori akomodasi.</div>;
  }

  return (
    <section aria-labelledby="categories-heading" className="py-20 bg-warm-50">
      <div className="container-site">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-gold-500 text-sm font-semibold tracking-wider uppercase mb-2">
              Accommodation Types
            </p>
            <h2 id="categories-heading" className="text-3xl md:text-4xl font-bold text-brand-950">
              Find your perfect fit
            </h2>
          </div>
          <Link
            to="/accommodations"
            className="text-brand-500 text-sm font-semibold hover:text-brand-700 transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            View all
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-4/3 rounded-2xl skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {categoriesWithPrice.map((category) => (
              <CategoryCard
                key={category.type}
                {...category}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---- Section: Featured Accommodations ----

function FeaturedSection() {
  const { data: accommodations = [], isLoading } = useFeaturedAccommodations();
  const featured = accommodations.slice(0, 4);

  return (
    <section aria-labelledby="featured-heading" className="py-20 bg-white">
      <div className="container-site">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-gold-500 text-sm font-semibold tracking-wider uppercase mb-2">
              Featured Properties
            </p>
            <h2 id="featured-heading" className="text-3xl md:text-4xl font-bold text-brand-950">
              Popular right now
            </h2>
          </div>
          <Link
            to="/accommodations"
            className="text-brand-500 text-sm font-semibold hover:text-brand-700 transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            View all accommodations
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-4/3 rounded-2xl skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((acc) => (
              <AccommodationCard key={acc.id} accommodation={acc} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---- Section: Benefits ----

interface BenefitProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function BenefitCard({ icon, title, description }: BenefitProps) {
  return (
    <div className="flex flex-col items-start gap-4 p-6 bg-white rounded-2xl divide-warm-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-brand-950 text-base mb-1.5">{title}</h3>
        <p className="text-sm text-warm-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function BenefitsSection() {
  const benefits: BenefitProps[] = [
    {
      icon: (
        <svg className="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
      title: 'Verified Properties',
      description: 'Every property is personally verified. What you see is exactly what you get.',
    },
    {
      icon: (
        <svg className="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
      ),
      title: 'Instant Availability',
      description: 'Real-time availability checking so you always book a confirmed room.',
    },
    {
      icon: (
        <svg className="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
        </svg>
      ),
      title: 'Secure Payment',
      description: 'Your payment is processed securely. Your data is always protected.',
    },
  ];

  return (
    <section aria-labelledby="benefits-heading" className="py-20 bg-warm-50">
      <div className="container-site">
        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-gold-500 text-sm font-semibold tracking-wider uppercase mb-2">
            Why Book With Us
          </p>
          <h2 id="benefits-heading" className="text-3xl md:text-4xl font-bold text-brand-950 mb-3">
            The NYH difference
          </h2>
          <p className="text-warm-600 max-w-xl mx-auto">
            We make booking accommodation in Bali simple, transparent, and reliable.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {benefits.map((benefit) => (
            <BenefitCard key={benefit.title} {...benefit} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Section: CTA Banner ----

function CtaBanner() {
  return (
    <section aria-labelledby="cta-heading" className="py-16 bg-brand-950">
      <div className="container-site text-center">
        <p className="text-brand-300 text-sm font-semibold tracking-wider uppercase mb-3">
          Ready to book?
        </p>
        <h2 id="cta-heading" className="text-white! text-3xl md:text-4xl font-bold mb-4">
          Start your Bali adventure today
        </h2>
        <p className="text-brand-300 mb-8 max-w-md mx-auto">
          Choose from private rooms, luxury villas, or affordable dormitories.
          Direct booking, instant confirmation.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/accommodations"
            className="px-8 py-3.5 bg-gold-500 text-white font-semibold rounded-xl hover:bg-gold-600 transition-colors shadow-md hover:shadow-lg text-sm"
          >
            Browse Accommodations
          </Link>
          <Link
            to="/my-booking"
            className="px-8 py-3.5 border border-brand-400 text-brand-200 font-semibold rounded-xl hover:bg-brand-900 transition-colors text-sm"
          >
            View My Booking
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---- HomePage ----

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedSection />
      <BenefitsSection />
      <CtaBanner />
    </>
  );
}
