import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { MobileMenu } from './MobileMenu';
import { Icon } from '@iconify/react';
const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/accommodations', label: 'Accommodations', end: false },
  { to: '/my-booking', label: 'My Booking', end: false },
] as const;


export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const displayImage = '/images/nyh-logo-circle.png';

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="container-site">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
              aria-label="NYH Booking System — Home"
            >
              <div className="w-8 h-8 flex items-center justify-center transition-transform duration-500">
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
              <div className="flex flex-col leading-none">
                <span className="font-bold text-brand-950 text-sm tracking-tight">NYH</span>
                <span className="text-[10px] text-warm-600 tracking-wider uppercase font-medium">
                  Naresy Youth Hostel
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    [
                      'px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                      isActive
                        ? 'bg-brand-100 text-brand-700'
                        : 'text-[#4a4a4a] hover:bg-warm-100 hover:text-brand-950',
                    ].join(' ')
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              <a
                href="https://wa.me/+628113859595"
                target='_blank'
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-lg hover:bg-brand-600 transition-colors shadow-sm hover:shadow-md"
              >
                <Icon icon="bi:whatsapp" /> +62 811-3859-595
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-toggle"
              type="button"
              className="md:hidden p-2 rounded-lg text-[#4a4a4a] hover:bg-warm-100 transition-colors"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navLinks={NAV_LINKS}
        currentPath={location.pathname}
      />
    </>
  );
}
