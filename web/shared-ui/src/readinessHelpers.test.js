import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DVSA_CATEGORIES,
  buildReadinessReportText,
  summarizeSkillsByLatest,
} from './readinessHelpers.js';

test('summarizeSkillsByLatest uses latest rating per skill and clears superseded weak ratings', () => {
  const skills = [
    { skill_name: 'Sat-Nav Independent Driving', category: 'Independent Driving', rating: 5, notes: 'Confident now' },
    { skill_name: 'Parallel & Bay Parking', category: 'Manoeuvres & Parking', rating: 4, notes: 'Smooth' },
    { skill_name: 'Sat-Nav Independent Driving', category: 'Independent Driving', rating: 2, notes: 'Old weak score' },
  ];
  const summary = summarizeSkillsByLatest(skills);
  assert.equal(summary.latestCount, 2);
  assert.equal(summary.avgRating, 4.5);
  assert.equal(summary.weakAreas.length, 0);
  assert.equal(summary.categoryBreakdown.length, DVSA_CATEGORIES.length);

  const byCat = Object.fromEntries(summary.categoryBreakdown.map((c) => [c.category, c]));
  assert.equal(byCat['Independent Driving'].avg_rating, 5);
  assert.equal(byCat['Independent Driving'].status, 'mastered');
  assert.equal(byCat['Control & Positioning'].status, 'not-evaluated');
});

test('buildReadinessReportText formats clean shareable pupil summary', () => {
  const text = buildReadinessReportText(
    { full_name: 'Amelia Patel', postcode: 'CR0 2AB' },
    {
      readiness_score: 83,
      pass_probability: 79,
      status_band: 'DVSA Test Ready',
      completed_hours: 18,
      scheduled_hours: 2,
      avg_skill_rating: 4.4,
      category_breakdown: [
        { category: 'Control & Positioning', evaluated_skills: 1, avg_rating: 5, status: 'mastered' },
        { category: 'Independent Driving', evaluated_skills: 0, avg_rating: 0, status: 'not-evaluated' },
      ],
      weak_areas: [],
      ai_recommendation: 'Book your practical slot.',
    },
  );
  assert.ok(text.includes('Amelia Patel (CR0 2AB)'));
  assert.ok(text.includes('Readiness Score: 83%'));
  assert.ok(text.includes('- Control & Positioning: 5/5 (mastered)'));
  assert.ok(text.includes('- Independent Driving: Not yet evaluated'));
});
