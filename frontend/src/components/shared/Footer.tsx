import { Link } from 'react-router-dom';

const FOOTER_LINKS = {
  Explore: [
    { to: '/', label: 'Home' },
    { to: '/accommodations', label: 'Accommodations' },
    { to: '/my-booking', label: 'My Booking' },
  ],
  Accommodation: [
    { to: '/accommodations?type=private_room', label: 'Private Rooms' },
    { to: '/accommodations?type=villa', label: 'Villas' },
    { to: '/accommodations?type=dormitory', label: 'Dormitories' },
  ],
} as const;

export function Footer() {
  const currentYear = new Date().getFullYear();
  const displayImage = '/images/nyh-logo-circle.png';

  return (
    <footer className="bg-brand-950 text-white mt-auto">
      <div className="container-site py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 mb-4"
              aria-label="NYH Booking System — Home"
            >
              <div className="w-9 h-9">
                <img
                  src={displayImage}
                  alt='Naresy Youth Hostel'
                  className={[
                    'w-full h-full object-cover transition-transform duration-500',
                    'group-hover:scale-105',
                  ].join(' ')}
                  loading="lazy"
                />
              </div>
              <div>
                <div className="font-bold text-white text-base tracking-tight">Naresy Youth Hostel</div>
                <div className="text-xs text-brand-300 tracking-wider">Private Room, Villa, and Student Accomodation in Bali</div>
              </div>
            </Link>
            <p className="text-sm text-brand-300 leading-relaxed max-w-xs">
              Find and book your perfect stay in Bali.
              Private rooms, villas, and dormitory accommodation available.
            </p>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([groupLabel, links]) => (
            <div key={groupLabel}>
              <h3 className="text-xs font-semibold text-brand-400 uppercase tracking-widest mb-4">
                {groupLabel}
              </h3>
              <ul className="space-y-2.5">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="text-sm text-brand-200 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-brand-900 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-400">
          <p>© {currentYear} NYH Booking System. All rights reserved.</p>
          {/* <p>Built with React + TypeScript + Vite</p> */}
        </div>
      </div>
    </footer>
  );
}