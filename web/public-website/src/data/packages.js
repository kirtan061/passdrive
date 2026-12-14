export const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?(\s?\d[A-Z]{2})?$/i;

export function normalizeUkPostcode(rawValue) {
  const compact = (rawValue || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!compact) return '';
  const match = compact.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return compact;
}

export const FALLBACK_PACKAGES = [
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
