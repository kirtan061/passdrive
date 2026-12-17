import React, { useEffect, useState } from 'react';
import { Check, Clock, Sparkles, CalendarCheck2 } from 'lucide-react';
import { Button, isStaticHostedWithoutApi } from '@passdrive/shared-ui';
import { FALLBACK_PACKAGES } from '../data/packages';

export function FeaturedPackagesGrid({ onBookPackage, onPackagesLoaded, filter: controlledFilter, onFilterChange }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('api');
  const [localFilter, setLocalFilter] = useState('all');

  const filter = controlledFilter || localFilter;
  const setFilter = (val) => {
    setLocalFilter(val);
    onFilterChange?.(val);
  };

  useEffect(() => {
    let active = true;
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';

    async function loadPackages() {
      if (isStaticHostedWithoutApi()) {
        if (active) {
          setPackages(FALLBACK_PACKAGES);
          setDataSource('live-demo');
          onPackagesLoaded?.(FALLBACK_PACKAGES);
          setLoading(false);
        }
        return;
      }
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
          onPackagesLoaded?.(list);
        } else if (active) {
          setPackages(FALLBACK_PACKAGES);
          setDataSource('fallback');
          onPackagesLoaded?.(FALLBACK_PACKAGES);
        }
      } catch {
        if (active) {
          setPackages(FALLBACK_PACKAGES);
          setDataSource('fallback');
          onPackagesLoaded?.(FALLBACK_PACKAGES);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPackages();
    return () => {
      active = false;
    };
  }, [onPackagesLoaded]);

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
                        onClick={() => onBookPackage?.(pkg)}
                        className="w-full"
                      >
                        <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                        Book {pkg.name}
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
