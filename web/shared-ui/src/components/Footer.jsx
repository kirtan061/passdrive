import React from 'react';
import { Phone, Mail, MapPin, ShieldCheck, Award } from 'lucide-react';
import { PassDriveLogo } from './Header';

export function Footer({
  phoneDisplay = '020 3371 7755',
  phoneHref = 'tel:02033717755',
  email = 'admissions@passdrive.co.uk',
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-racing-green-950 text-racing-green-100 border-t-4 border-gold">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pb-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <PassDriveLogo light />
            <p className="text-sm leading-relaxed text-racing-green-200/90">
              UK&apos;s trusted driving academy combining DVSA Grade A &amp; B tuition,
              modern dual-control vehicles, and structured progress tracking.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-racing-green-900 px-3 py-1.5 text-xs font-semibold text-gold-200 border border-gold/30">
                <Award className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                92% Pass Rate
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-racing-green-900 px-3 py-1.5 text-xs font-semibold text-racing-green-100 border border-racing-green-700">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                DVSA Grade A/B
              </span>
            </div>
          </div>

          {/* Courses */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Driving Courses
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-racing-green-200">
              <li>
                <a href="#packages" className="hover:text-white transition-colors">
                  Manual &amp; Automatic Tuition
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white transition-colors">
                  Intensive Fast-Track Courses
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white transition-colors">
                  Pass Plus &amp; Motorway Confidence
                </a>
              </li>
              <li>
                <a href="#postcode-check" className="hover:text-white transition-colors">
                  Test Centre Coverage Check
                </a>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Academy Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-racing-green-200">
              <li>
                <a href="#portal" className="hover:text-white transition-colors">
                  Pupil Progress Portal
                </a>
              </li>
              <li>
                <a href="#instructors" className="hover:text-white transition-colors">
                  ADI Instructor Hub
                </a>
              </li>
              <li>
                <a href="#trust-metrics" className="hover:text-white transition-colors">
                  DVSA Standards &amp; Safety
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white transition-colors">
                  Block Booking Discounts
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Speak With Admissions
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-racing-green-200">
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2.5 font-semibold text-white hover:text-gold-200 transition-colors"
                >
                  <Phone className="h-4 w-4 text-gold-300 shrink-0" aria-hidden="true" />
                  {phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-gold-300 shrink-0" aria-hidden="true" />
                  {email}
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Greater London, Surrey, Kent &amp; Home Counties</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-racing-green-800 pt-6 text-xs text-racing-green-300 sm:flex-row">
          <p>&copy; {year} PassDrive Driving Academy Ltd. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" className="hover:text-white transition-colors">
              Terms of Tuition
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
