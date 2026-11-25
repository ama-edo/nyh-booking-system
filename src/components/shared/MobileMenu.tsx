import { Icon } from '@iconify/react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

interface NavLinkItem {
  to: string;
  label: string;
  end: boolean;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: readonly NavLinkItem[];
  currentPath: string;
}

export function MobileMenu({ isOpen, onClose, navLinks, currentPath }: MobileMenuProps) {
  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Menu Panel */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="fixed top-16 inset-x-0 z-40 md:hidden bg-white border-b divide-warm-200 shadow-lg animate-fade-in"
      >
        <div className="container-site py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map(({ to, label, end }) => {
              const isActive = end ? currentPath === to : currentPath.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={[
                    'px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-100 text-brand-700'
                      : 'text-[#4a4a4a] hover:bg-warm-100 hover:text-brand-950',
                  ].join(' ')}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t divide-warm-200">
            <a
              href="https://wa.me/+628113859595"
              target='_blank'
              rel='noopener noreferrer'
              onClick={onClose}
              className="flex items-center justify-center w-full gap-2 px-4 py-3 bg-brand-500 text-white text-sm font-medium rounded-xl hover:bg-brand-600 transition-colors"
            >
              <Icon icon="bi:whatsapp" /> +62 811-3859-595
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
