import React, { useState } from 'react';
import { Phone, Mail, MapPin, ShieldCheck, Award, X } from 'lucide-react';
import { getPortalUrls } from '../portalUrls';
import { PassDriveLogo } from './Header';

const LEGAL_COPY = {
  privacy: {
    title: 'PassDrive UK Privacy Policy',
    paragraphs: [
      'PassDrive Driving Academy Ltd collects only the minimum personal information required to verify postcode instructor coverage, schedule DVSA-approved lessons, track syllabus competencies, and issue VAT-compliant receipts.',
      'Pupil credentials are protected with PBKDF2 password hashing and signed JWT session tokens. We never sell or share learner details with third-party marketing brokers.',
    ],
  },
  terms: {
    title: 'PassDrive UK Terms of Tuition',
    paragraphs: [
      'All practical tuition is delivered by DVSA Approved Driving Instructors (Grade A & Grade B) in dual-control, fully insured vehicles. Lessons can be rescheduled or cancelled free of charge with at least 24 hours notice.',
      'AI Practical Test Readiness predictions provide guidance from logged lesson hours, DVSA competency ratings, and mock tests; final practical test readiness is confirmed jointly with your supervising ADI instructor.',
    ],
  },
};

export function Footer({
  phoneDisplay = '020 3371 7755',
  phoneHref = 'tel:02033717755',
  email = 'admissions@passdrive.co.uk',
  publicBaseUrl,
  pupilPortalUrl,
  adminPortalUrl,
  staffPortalUrl,
  isPublicSite = false,
  onSelectCourse,
}) {
  const urls = getPortalUrls();
  const resolvedPublicUrl = (publicBaseUrl || urls.publicUrl).replace(/\/$/, '');
  const resolvedPupilUrl = pupilPortalUrl || urls.pupilUrl;
  const resolvedAdminUrl = adminPortalUrl || urls.adminUrl;
  const resolvedStaffUrl = staffPortalUrl || urls.staffUrl;
  const year = new Date().getFullYear();
  const [legalDoc, setLegalDoc] = useState(null);

  const isLocalPublic =
    isPublicSite ||
    (typeof window !== 'undefined' &&
      (window.location.port === '5173' ||
        window.location.pathname === '/passdrive' ||
        window.location.pathname === '/passdrive/' ||
        window.location.pathname === '/passdrive/index.html'));

  const publicHref = (hash, courseFilter) => {
    if (isLocalPublic) return hash;
    return courseFilter ? `${resolvedPublicUrl}/?course=${encodeURIComponent(courseFilter)}${hash}` : `${resolvedPublicUrl}/${hash}`;
  };

  const handleCourseClick = (e, filterValue, hash = '#packages') => {
    if (isLocalPublic && onSelectCourse) {
      onSelectCourse(filterValue);
    }
    if (!isLocalPublic) {
      // Allow normal cross-app navigation
      return;
    }
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const activeLegal = legalDoc ? LEGAL_COPY[legalDoc] : null;

  return (
    <>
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
                  <a
                    href={publicHref('#packages', 'all')}
                    onClick={(e) => handleCourseClick(e, 'all', '#packages')}
                    className="hover:text-white transition-colors"
                  >
                    Manual &amp; Automatic Tuition
                  </a>
                </li>
                <li>
                  <a
                    href={publicHref('#packages', 'manual')}
                    onClick={(e) => handleCourseClick(e, 'manual', '#packages')}
                    className="hover:text-white transition-colors"
                  >
                    Intensive Fast-Track Courses
                  </a>
                </li>
                <li>
                  <a
                    href={publicHref('#packages', 'automatic')}
                    onClick={(e) => handleCourseClick(e, 'automatic', '#packages')}
                    className="hover:text-white transition-colors"
                  >
                    Pass Plus &amp; Motorway Confidence
                  </a>
                </li>
                <li>
                  <a
                    href={publicHref('#postcode-check')}
                    className="hover:text-white transition-colors"
                  >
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
                  <a href={resolvedPupilUrl} className="hover:text-white transition-colors">
                    Pupil Progress Portal
                  </a>
                </li>
                <li>
                  <a href={resolvedStaffUrl} className="hover:text-white transition-colors">
                    ADI Instructor Hub
                  </a>
                </li>
                <li>
                  <a href={resolvedAdminUrl} className="hover:text-white transition-colors">
                    Operations Admin Console
                  </a>
                </li>
                <li>
                  <a href={publicHref('#trust-metrics')} className="hover:text-white transition-colors">
                    DVSA Standards &amp; Safety
                  </a>
                </li>
                <li>
                  <a
                    href={publicHref('#packages', 'all')}
                    onClick={(e) => handleCourseClick(e, 'all', '#packages')}
                    className="hover:text-white transition-colors"
                  >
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
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-white transition-colors"
              >
                Terms of Tuition
              </button>
            </div>
          </div>
        </div>
      </footer>

      {activeLegal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setLegalDoc(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 text-slateink shadow-elevated border border-racing-green-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-racing-green-100 pb-3">
              <h3 className="text-lg font-extrabold text-racing-green-900">{activeLegal.title}</h3>
              <button
                type="button"
                aria-label="Close legal dialog"
                onClick={() => setLegalDoc(null)}
                className="rounded-lg p-1.5 text-slateink/60 hover:bg-racing-green-50 hover:text-racing-green"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slateink/80">
              {activeLegal.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Footer;
