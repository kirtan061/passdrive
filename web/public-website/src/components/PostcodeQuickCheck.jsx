import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, ArrowRight, Loader2, CalendarCheck2 } from 'lucide-react';
import { Button, isStaticHostedWithoutApi } from '@passdrive/shared-ui';
import { UK_POSTCODE_REGEX, normalizeUkPostcode } from '../data/packages';

const FALLBACK_COVERAGE_ZONES = [
  {
    prefix: /^(SW|SE|WC|EC|NW|W|E|N)\d/i,
    area: 'Greater London',
    centres: 'Morden, Hither Green, Hendon & Goodmayes',
    instructors: 18,
    next_available_days: 2,
  },
  {
    prefix: /^(CR|SM|KT|TW|BR|DA)\d/i,
    area: 'Surrey & Kent Borders',
    centres: 'Croydon, Tolworth, Bromley & Sidcup',
    instructors: 11,
    next_available_days: 3,
  },
  {
    prefix: /^(HA|UB|IG|RM|EN)\d/i,
    area: 'Outer London',
    centres: 'Pinner, Southall, Hornchurch & Chingford',
    instructors: 9,
    next_available_days: 3,
  },
];

function lookupFallbackZone(cleaned) {
  const matched = FALLBACK_COVERAGE_ZONES.find((z) => z.prefix.test(cleaned));
  if (matched) {
    return {
      valid: true,
      postcode: cleaned,
      area: matched.area,
      centres: matched.centres,
      instructors: matched.instructors,
      next_available_days: matched.next_available_days,
    };
  }
  return {
    valid: true,
    postcode: cleaned,
    area: 'UK Regional Network',
    centres: 'Your nearest DVSA Practical Test Centre',
    instructors: 6,
    next_available_days: 5,
  };
}

export function PostcodeQuickCheck({ onBookPostcode }) {
  const [postcode, setPostcode] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = normalizeUkPostcode(postcode);
    if (!cleaned || !UK_POSTCODE_REGEX.test(cleaned)) {
      setResult({
        valid: false,
        message: 'Please enter a valid UK postcode (e.g. SW1A 1AA, CR0 2AB, or E14).',
      });
      return;
    }

    setChecking(true);
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';

    if (isStaticHostedWithoutApi()) {
      setResult(lookupFallbackZone(cleaned));
      setChecking(false);
      return;
    }

    try {
      const res = await fetch(
        `${apiBase}/api/v1/public/postcode-check/?postcode=${encodeURIComponent(cleaned)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (res.ok) {
        const payload = await res.json();
        setResult({
          valid: true,
          postcode: payload.postcode || cleaned,
          area: payload.area,
          centres: payload.centres,
          instructors: payload.instructors,
          next_available_days: payload.next_available_days,
        });
        return;
      }
      if (res.status === 400) {
        const errPayload = await res.json().catch(() => ({}));
        setResult({
          valid: false,
          message:
            errPayload.detail ||
            'Please enter a valid UK postcode (e.g. SW1A 1AA, CR0 2AB, or E14).',
        });
        return;
      }
      setResult(lookupFallbackZone(cleaned));
    } catch {
      setResult(lookupFallbackZone(cleaned));
    } finally {
      setChecking(false);
    }
  };

  return (
    <div id="postcode-check" className="mt-7">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-2.5 rounded-2xl bg-white p-2 shadow-card border border-racing-green-100 max-w-xl"
      >
        <label htmlFor="postcode-input" className="sr-only">
          Enter your UK postcode
        </label>
        <div className="relative flex-1 flex items-center">
          <MapPin className="ml-3 h-5 w-5 text-gold shrink-0" aria-hidden="true" />
          <input
            id="postcode-input"
            type="text"
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="Enter UK postcode (e.g. SW1A 1AA)"
            autoComplete="postal-code"
            className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base font-medium text-slateink placeholder:text-slateink/45 focus:outline-none uppercase"
          />
        </div>
        <Button type="submit" variant="primary" size="md" disabled={checking} className="sm:shrink-0">
          {checking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Checking...
            </>
          ) : (
            <>
              Check Availability
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      {/* Fixed min-height slot prevents layout shift when feedback appears */}
      <div className="mt-3 min-h-[28px]" aria-live="polite">
        {result && !result.valid && (
          <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            {result.message}
          </p>
        )}
        {result && result.valid && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm font-medium text-racing-green-900 bg-racing-green-50 border border-racing-green-200 rounded-xl px-3.5 py-2.5 max-w-xl">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-racing-green" aria-hidden="true" />
              <span>
                <strong>{result.postcode}</strong> covered ({result.area}) —{' '}
                <strong>{result.instructors} Grade A/B instructors</strong> near {result.centres}.
                {result.next_available_days ? (
                  <span className="text-racing-green-700">
                    {' '}
                    Next slot in {result.next_available_days}{' '}
                    {result.next_available_days === 1 ? 'day' : 'days'}.
                  </span>
                ) : null}
              </span>
            </div>
            {onBookPostcode ? (
              <button
                type="button"
                onClick={() => onBookPostcode(result.postcode)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-racing-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-racing-green-800 transition-colors shrink-0"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                Book in {result.postcode}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export default PostcodeQuickCheck;
