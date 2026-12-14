import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FALLBACK_PACKAGES,
  UK_POSTCODE_REGEX,
  normalizeUkPostcode,
} from './packages.js';

test('normalizeUkPostcode formats outward and full UK postcodes cleanly', () => {
  assert.equal(normalizeUkPostcode(' sw1a1aa '), 'SW1A 1AA');
  assert.equal(normalizeUkPostcode('cr0 2ab'), 'CR0 2AB');
  assert.equal(normalizeUkPostcode('e14'), 'E14');
  assert.equal(normalizeUkPostcode(''), '');
});

test('UK_POSTCODE_REGEX accepts valid UK postcodes and rejects invalid strings', () => {
  assert.equal(UK_POSTCODE_REGEX.test('SW1A 1AA'), true);
  assert.equal(UK_POSTCODE_REGEX.test('M1 1AE'), true);
  assert.equal(UK_POSTCODE_REGEX.test('E14'), true);
  assert.equal(UK_POSTCODE_REGEX.test('12345'), false);
  assert.equal(UK_POSTCODE_REGEX.test('INVALID'), false);
});

test('FALLBACK_PACKAGES exposes expected featured starter, confidence, and intensive packages', () => {
  assert.equal(FALLBACK_PACKAGES.length, 3);
  assert.deepEqual(
    FALLBACK_PACKAGES.map((pkg) => pkg.slug),
    ['starter-assessment', 'confidence-10-hour', 'fast-track-20-hour']
  );
});
