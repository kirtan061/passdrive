import React, { useCallback, useState } from 'react';
import { ShieldCheck, Phone, CheckCircle2, Award, CalendarCheck2 } from 'lucide-react';
import { Header, Footer, Button, getPortalUrls } from '@passdrive/shared-ui';
import { HeroVideoReel } from './components/HeroVideoReel';
import { PostcodeQuickCheck } from './components/PostcodeQuickCheck';
import { TrustMetricsBanner } from './components/TrustMetricsBanner';
import { FeaturedPackagesGrid } from './components/FeaturedPackagesGrid';
import { StickyContactBar } from './components/StickyContactBar';
import { BookAssessmentModal } from './components/BookAssessmentModal';
import { FALLBACK_PACKAGES } from './data/packages';

const INSTRUCTOR_STANDARDS = [
  {
    title: 'DVSA Grade A & B Tuition',
    description:
      'Every PassDrive instructor holds full DVSA ADI certification, enhanced DBS clearance, and continuous standards coaching.',
  },
  {
    title: 'Structured Syllabus Tracking',
    description:
      'Track all 27 DVSA driving competencies after each lesson so you know the exact moment you are test-ready.',
  },
  {
    title: 'Flexible 7-Day Scheduling',
    description:
      'Early morning, evening, and weekend pickup from home, college, or workplace across Greater London and Home Counties.',
  },
];

export function App() {
  const [packages, setPackages] = useState(FALLBACK_PACKAGES);
  const [packageFilter, setPackageFilter] = useState(() => {
    if (typeof window !== 'undefined') {
      const c = new URLSearchParams(window.location.search).get('course');
      if (c === 'manual' || c === 'automatic' || c === 'all') return c;
    }
    return 'all';
  });
  const [bookingModal, setBookingModal] = useState({
    isOpen: false,
    packageSlug: '',
    transmission: 'manual',
    postcode: '',
  });

  const openBookingModal = useCallback(({ packageSlug = '', transmission = 'manual', postcode = '' } = {}) => {
    setBookingModal({
      isOpen: true,
      packageSlug,
      transmission,
      postcode,
    });
  }, []);

  const closeBookingModal = useCallback(() => {
    setBookingModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleBookPackage = useCallback(
    (pkg) => {
      openBookingModal({
        packageSlug: pkg.slug,
        transmission: pkg.transmission || 'manual',
      });
    },
    [openBookingModal]
  );

  const handleBookPostcode = useCallback(
    (postcode) => {
      openBookingModal({ postcode });
    },
    [openBookingModal]
  );

  const { pupilUrl } = getPortalUrls();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header portalHref={pupilUrl} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-ivory via-ivory to-racing-green-50/60 py-10 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Copy & Postcode Check */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-racing-green-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-racing-green border border-racing-green-200">
                  <Award className="h-4 w-4 text-gold" aria-hidden="true" />
                  92% Pass Rate • DVSA Grade A/B Academy
                </div>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-racing-green-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                  Learn With Precision.{' '}
                  <span className="text-racing-green">Pass With</span>{' '}
                  <span className="text-gold">Confidence.</span>
                </h1>

                <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-slateink/80">
                  Master UK roads alongside top-rated DVSA Grade A &amp; B instructors in
                  dual-control manual and automatic vehicles. Start with a 2-hour
                  assessment in your postcode.
                </p>

                {/* Postcode Quick-Check Input */}
                <PostcodeQuickCheck onBookPostcode={handleBookPostcode} />

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button
                    variant="gold"
                    size="lg"
                    onClick={() => openBookingModal({ packageSlug: 'starter-assessment' })}
                  >
                    <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                    Book 2-Hour Assessment
                  </Button>
                  <Button variant="outline" size="lg" href="tel:02033717755">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call 020 3371 7755
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-slateink/70">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-racing-green" aria-hidden="true" />
                    No booking fees
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-racing-green" aria-hidden="true" />
                    Manual &amp; Automatic
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-racing-green" aria-hidden="true" />
                    Home &amp; Work Pickup
                  </span>
                </div>
              </div>

              {/* Right Hero Tuition Video Reel */}
              <div className="lg:col-span-6">
                <HeroVideoReel />
              </div>
            </div>
          </div>
        </section>

        {/* Trust Metrics Banner */}
        <TrustMetricsBanner />

        {/* Featured Lesson Packages Grid */}
        <FeaturedPackagesGrid
          onBookPackage={handleBookPackage}
          onPackagesLoaded={setPackages}
          filter={packageFilter}
          onFilterChange={setPackageFilter}
        />

        {/* Instructor Excellence Band */}
        <section id="instructors" className="py-16 bg-white border-t border-racing-green-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                The PassDrive Standard
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-racing-green-900">
                Why 92% of PassDrive Pupils Pass First Time
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {INSTRUCTOR_STANDARDS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl bg-ivory p-6 border border-racing-green-100"
                >
                  <h3 className="text-lg font-bold text-racing-green-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slateink/75">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer isPublicSite onSelectCourse={setPackageFilter} />
      <StickyContactBar />

      <BookAssessmentModal
        isOpen={bookingModal.isOpen}
        onClose={closeBookingModal}
        packages={packages}
        initialPackageSlug={bookingModal.packageSlug}
        initialTransmission={bookingModal.transmission}
        initialPostcode={bookingModal.postcode}
      />
    </div>
  );
}

export default App;
