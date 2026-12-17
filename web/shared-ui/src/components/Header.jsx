import React, { useState } from 'react';
import { Menu, X, Phone, ShieldCheck, ChevronRight } from 'lucide-react';
import { Button } from './Button';

const DEFAULT_NAV_ITEMS = [
  { label: 'Lesson Packages', href: '#packages' },
  { label: 'Why PassDrive', href: '#trust-metrics' },
  { label: 'Postcode Check', href: '#postcode-check' },
  { label: 'Instructors', href: '#instructors' },
];

export function PassDriveLogo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
          light
            ? 'bg-racing-green-800 border-gold-400/50 text-gold-300'
            : 'bg-racing-green border-gold/40 text-gold-200'
        } shadow-sm`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 3v6.5" />
          <path d="M4.2 16.5l5.6-3.2" />
          <path d="M19.8 16.5l-5.6-3.2" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-racing-green-900'
          }`}
        >
          Pass<span className={light ? 'text-gold-300' : 'text-gold'}>Drive</span>
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
            light ? 'text-racing-green-200' : 'text-racing-green-600'
          }`}
        >
          Driving Academy
        </span>
      </span>
    </span>
  );
}

export function Header({
  navItems = DEFAULT_NAV_ITEMS,
  brandHref = '/',
  phoneDisplay = '020 3371 7755',
  phoneHref = 'tel:02033717755',
  ctaLabel = 'Book Lesson',
  ctaHref = '#packages',
  onCtaClick,
  portalLabel = 'Pupil Login',
  portalHref = '#portal',
  appBadge,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-racing-green-100 bg-white/95 backdrop-blur-md">
      {/* Top reassurance strip - fixed height to avoid layout shift */}
      <div className="hidden sm:block bg-racing-green-900 text-racing-green-100 text-xs">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-gold-200">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              DVSA Approved Grade A &amp; B Instructors
            </span>
            <span className="text-racing-green-400" aria-hidden="true">|</span>
            <span>92% First-Time Pass Rate Across London &amp; UK</span>
          </div>
          <a
            href={phoneHref}
            className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-gold-200 transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
            Call {phoneDisplay}
          </a>
        </div>
      </div>

      {/* Main navigation bar - explicit h-16 / h-20 prevents CLS */}
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a href={brandHref} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-xl">
            <PassDriveLogo />
          </a>
          {appBadge ? (
            <span className="hidden sm:inline-flex items-center rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-semibold text-gold-700 border border-gold-200">
              {appBadge}
            </span>
          ) : null}
        </div>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href || '#'}
              onClick={(e) => {
                if (item.onClick) {
                  e.preventDefault();
                  item.onClick();
                }
              }}
              className="text-sm font-semibold text-slateink/80 hover:text-racing-green transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-3">
          {portalLabel ? (
            <Button variant="ghost" size="sm" href={portalHref}>
              {portalLabel}
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="md"
            href={onCtaClick ? undefined : ctaHref}
            onClick={onCtaClick}
          >
            {ctaLabel}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Mobile actions */}
        <div className="flex lg:hidden items-center gap-2">
          <a
            href={phoneHref}
            aria-label={`Call PassDrive on ${phoneDisplay}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-racing-green-50 text-racing-green hover:bg-racing-green-100 transition-colors"
          >
            <Phone className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-racing-green-200 text-racing-green-900 hover:bg-racing-green-50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="lg:hidden border-t border-racing-green-100 bg-white px-4 pb-5 pt-3 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href || '#'}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                  setMobileOpen(false);
                }}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-slateink hover:bg-racing-green-50 hover:text-racing-green transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-racing-green-100 pt-4">
            {portalLabel ? (
              <Button variant="outline" size="md" href={portalHref} className="w-full" onClick={() => setMobileOpen(false)}>
                {portalLabel}
              </Button>
            ) : null}
            <Button
              variant="primary"
              size="md"
              href={onCtaClick ? undefined : ctaHref}
              className="w-full"
              onClick={() => {
                if (onCtaClick) onCtaClick();
                setMobileOpen(false);
              }}
            >
              {ctaLabel}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
