import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@passdrive/shared-ui';

const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?(\s?\d[A-Z]{2})?$/i;

const COVERAGE_ZONES = [
  { prefix: /^(SW|SE|W|WC|EC|E|N|NW)/i, area: 'Greater London', centres: 'Morden, Hither Green, Hendon & Goodmayes', instructors: 18 },
  { prefix: /^(CR|SM|KT|TW|BR|DA)/i, area: 'Surrey & Kent Borders', centres: 'Croydon, Tolworth, Bromley & Sidcup', instructors: 11 },
  { prefix: /^(HA|UB|IG|RM|EN)/i, area: 'Outer London', centres: 'Pinner, Southall, Hornchurch & Chingford', instructors: 9 },
];

export function PostcodeQuickCheck() {
  const [postcode, setPostcode] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = postcode.trim().toUpperCase();
    if (!cleaned || !UK_POSTCODE_REGEX.test(cleaned)) {
      setResult({
        valid: false,
        message: 'Please enter a valid UK postcode (e.g. SW1A 1AA, CR0 2AB, or E14).',
      });
      return;
    }

    const matchedZone = COVERAGE_ZONES.find((z) => z.prefix.test(cleaned)) || {
      area: 'UK Regional Network',
      centres: 'Your nearest DVSA Practical Test Centre',
      instructors: 6,
    };

    setResult({
      valid: true,
      postcode: cleaned,
      area: matchedZone.area,
      centres: matchedZone.centres,
      instructors: matchedZone.instructors,
    });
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
        <Button type="submit" variant="primary" size="md" className="sm:shrink-0">
          Check Availability
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
          <div className="inline-flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-racing-green-900 bg-racing-green-50 border border-racing-green-200 rounded-xl px-3.5 py-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-racing-green" aria-hidden="true" />
            <span>
              <strong>{result.postcode}</strong> covered ({result.area}) —{' '}
              <strong>{result.instructors} Grade A/B instructors</strong> near {result.centres}.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default PostcodeQuickCheck;
