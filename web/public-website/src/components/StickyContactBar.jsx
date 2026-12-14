import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';

export function StickyContactBar({
  phoneDisplay = '020 3371 7755',
  phoneHref = 'tel:02033717755',
  whatsappHref = 'https://wa.me/442033717755?text=Hi%20PassDrive%2C%20I%20would%20like%20to%20book%20driving%20lessons.',
}) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col sm:flex-row items-end sm:items-center gap-2.5"
      aria-label="Quick contact actions"
    >
      {/* Sticky WhatsApp Call / Chat button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat or call on WhatsApp"
        className="pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full bg-[#128C7E] px-4 text-sm font-bold text-white shadow-elevated hover:bg-[#0E7266] transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Sticky direct phone dialer button (020 3371 7755) */}
      <a
        href={phoneHref}
        aria-label={`Call PassDrive now on ${phoneDisplay}`}
        className="pointer-events-auto inline-flex h-12 items-center gap-2.5 rounded-full bg-racing-green px-5 text-sm font-bold text-white shadow-elevated border-2 border-gold-400/80 hover:bg-racing-green-800 transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-white">
          <Phone className="h-4 w-4" aria-hidden="true" />
        </span>
        <span>{phoneDisplay}</span>
      </a>
    </div>
  );
}

export default StickyContactBar;
