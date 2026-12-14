import React, { useEffect, useState } from 'react';
import { Check, Clock, Sparkles, Phone } from 'lucide-react';
import { Button } from '@passdrive/shared-ui';

const FALLBACK_PACKAGES = [
  {
    id: 1,
    slug: 'starter-assessment',
    name: 'Starter Assessment',
    transmission: 'manual',
    hours: 2,
    price_gbp: '72.00',
    hourly_rate_gbp: '36.00',
    badge: 'New Learner Offer',
    is_featured: true,
    summary: 'Ideal 2-hour introductory evaluation with a DVSA Grade A/B instructor.',
    highlights: [
      'Door-to-door pickup & drop-off',
      'Personalised pass-plan roadmap',
      'Manual or automatic dual-control car',
    ],
  },
  {
    id: 2,
    slug: 'confidence-10-hour',
    name: '10-Hour Confidence Block',
    transmission: 'automatic',
    hours: 10,
    price_gbp: '350.00',
    hourly_rate_gbp: '35.00',
    badge: 'Most Popular',
    is_featured: true,
    summary: 'Build smooth city control, roundabout judgement, and manoeuvre precision.',
    highlights: [
      'Save £30 vs pay-as-you-go rate',
      'Free digital pupil progress log',
      'Priority evening & weekend slots',
    ],
  },
  {
    id: 3,
    slug: 'fast-track-20-hour',
    name: '20-Hour Fast-Track Intensive',
    transmission: 'manual',
    hours: 20,
    price_gbp: '660.00',
    hourly_rate_gbp: '33.00',
    badge: 'Best Value',
    is_featured: true,
    summary: 'Accelerated test-ready tuition with mock exam simulation on local routes.',
    highlights: [
      'Full 40-min DVSA mock test included',
      'Test-day car & instructor support',
      '92% first-time pass methodology',
    ],
  },
];

export function FeaturedPackagesGrid() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('api');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let active = true;
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';

    async function loadPackages() {
      try {
        const res = await fetch(`${apiBase}/api/v1/public/packages/`, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        const list = Array.isArray(payload) ? payload : payload.results || [];
        if (active && list.length > 0) {
          setPackages(list);
          setDataSource('api');
        } else if (active) {
          setPackages(FALLBACK_PACKAGES);
          setDataSource('fallback');
        }
      } catch {
        if (active) {
          setPackages(FALLBACK_PACKAGES);
          setDataSource('fallback');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPackages();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    filter === 'all'
      ? packages
      : packages.filter((pkg) => (pkg.transmission || '').toLowerCase() === filter);

  return (
    <section id="packages" className="py-16 sm:py-20 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-700 border border-gold-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Featured Lesson Packages
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-racing-green-900">
              Transparent Tuition, Built to Pass First Time
            </h2>
            <p className="mt-2 text-base text-slateink/75">
              Choose manual or automatic dual-control lessons with zero hidden fees and free pupil progress tracking.
            </p>
          </div>

          {/* Transmission filter */}
          <div
            role="group"
            aria-label="Filter packages by transmission"
            className="inline-flex rounded-xl bg-white p-1 shadow-sm border border-racing-green-100 self-start"
          >
            {[
              { id: 'all', label: 'All Courses' },
              { id: 'manual', label: 'Manual' },
              { id: 'automatic', label: 'Automatic' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-racing-green text-white shadow-sm'
                      : 'text-slateink/70 hover:text-racing-green'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fixed min-height container avoids layout shift */}
        <div className="mt-10 min-h-[420px]">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[410px] rounded-3xl bg-white/80 p-7 border border-racing-green-100 animate-pulse"
                >
                  <div className="h-5 w-28 rounded bg-racing-green-100" />
                  <div className="mt-4 h-7 w-48 rounded bg-racing-green-100" />
                  <div className="mt-3 h-4 w-full rounded bg-racing-green-50" />
                  <div className="mt-8 h-10 w-32 rounded bg-gold-100" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((pkg, idx) => {
                const isHighlighted = idx === 1 || pkg.badge === 'Most Popular';
                return (
                  <article
                    key={pkg.id || pkg.slug}
                    className={`relative flex flex-col justify-between rounded-3xl p-7 transition-shadow duration-200 ${
                      isHighlighted
                        ? 'bg-racing-green-900 text-white shadow-elevated border-2 border-gold-400'
                        : 'bg-white text-slateink shadow-card border border-racing-green-100 hover:shadow-elevated'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                            isHighlighted
                              ? 'bg-gold text-white'
                              : 'bg-racing-green-50 text-racing-green border border-racing-green-100'
                          }`}
                        >
                          {pkg.badge || 'Featured'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide ${
                            isHighlighted ? 'text-gold-200' : 'text-gold-700'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {pkg.hours} Hours • {pkg.transmission}
                        </span>
                      </div>

                      <h3
                        className={`mt-5 text-xl font-extrabold ${
                          isHighlighted ? 'text-white' : 'text-racing-green-900'
                        }`}
                      >
                        {pkg.name}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          isHighlighted ? 'text-racing-green-100/90' : 'text-slateink/75'
                        }`}
                      >
                        {pkg.summary}
                      </p>

                      <div className="mt-6 flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold tracking-tight tabular-nums">
                          £{Number(pkg.price_gbp).toFixed(0)}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            isHighlighted ? 'text-gold-200' : 'text-slateink/60'
                          }`}
                        >
                          (£{Number(pkg.hourly_rate_gbp).toFixed(2)}/hr)
                        </span>
                      </div>

                      <ul className="mt-6 space-y-2.5">
                        {(pkg.highlights || []).map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm">
                            <Check
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                isHighlighted ? 'text-gold-300' : 'text-racing-green'
                              }`}
                              aria-hidden="true"
                            />
                            <span className={isHighlighted ? 'text-racing-green-50' : 'text-slateink/85'}>
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 pt-4 border-t border-current/10">
                      <Button
                        variant={isHighlighted ? 'gold' : 'primary'}
                        size="lg"
                        href="tel:02033717755"
                        className="w-full"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        Book Package • 020 3371 7755
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slateink/55">
          {dataSource === 'api'
            ? 'Live course pricing synced from PassDrive Admissions API.'
            : 'Showing standard UK tuition rates. Call 020 3371 7755 for bespoke intensive quotes.'}
        </p>
      </div>
    </section>
  );
}

export default FeaturedPackagesGrid;
