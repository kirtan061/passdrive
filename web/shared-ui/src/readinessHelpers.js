export const DVSA_CATEGORIES = [
  'Control & Positioning',
  'Junctions & Roundabouts',
  'Manoeuvres & Parking',
  'Roadcraft & Speed',
  'Independent Driving',
];

export function summarizeSkillsByLatest(pupilSkills = []) {
  const latestBySkill = new Map();
  for (const ev of pupilSkills) {
    if (!ev?.skill_name || latestBySkill.has(ev.skill_name)) continue;
    latestBySkill.set(ev.skill_name, ev);
  }
  const latestList = Array.from(latestBySkill.values());

  const avgRating = latestList.length
    ? latestList.reduce((sum, ev) => sum + Number(ev.rating || 0), 0) / latestList.length
    : 0;

  const weakAreas = latestList
    .filter((ev) => Number(ev.rating) <= 3)
    .slice(0, 4)
    .map((ev) => ({
      skill: ev.skill_name,
      category: ev.category,
      rating: ev.rating,
      notes: ev.notes || 'Practice more with instructor.',
    }));

  const categoryBreakdown = DVSA_CATEGORIES.map((category) => {
    const matching = latestList.filter((ev) => ev.category === category);
    const catAvg = matching.length
      ? matching.reduce((sum, ev) => sum + Number(ev.rating || 0), 0) / matching.length
      : 0;
    const roundedAvg = Number(catAvg.toFixed(2));
    return {
      category,
      evaluated_skills: matching.length,
      avg_rating: roundedAvg,
      mastery_pct: Math.round((roundedAvg / 5) * 100),
      status: matching.length === 0 ? 'not-evaluated' : roundedAvg >= 4 ? 'mastered' : 'improving',
    };
  });

  return {
    latestCount: latestList.length,
    avgRating,
    weakAreas,
    categoryBreakdown,
  };
}

export function buildReadinessReportText(user, readiness) {
  if (!readiness) return '';
  const pupilName = user?.full_name || readiness.pupil_name || user?.username || 'PassDrive Pupil';
  const lines = [
    `PassDrive UK — DVSA Practical Test Readiness Summary`,
    `Pupil: ${pupilName}${user?.postcode ? ` (${user.postcode})` : ''}`,
    `Readiness Score: ${readiness.readiness_score}% — ${readiness.status_band}`,
    `Estimated Pass Probability: ${readiness.pass_probability}%`,
    `Completed Tuition: ${readiness.completed_hours}h (Scheduled: ${readiness.scheduled_hours || 0}h)`,
    `Average DVSA Skill Rating: ${readiness.avg_skill_rating} / 5.0`,
    '',
    'DVSA Syllabus Category Breakdown:',
    ...(readiness.category_breakdown || []).map((cat) =>
      cat.evaluated_skills > 0
        ? `- ${cat.category}: ${cat.avg_rating}/5 (${cat.status})`
        : `- ${cat.category}: Not yet evaluated`,
    ),
  ];

  if (readiness.latest_mock) {
    const m = readiness.latest_mock;
    lines.push(
      '',
      `Latest Mock Test (${m.test_centre}, ${m.test_date}): ${m.passed ? 'PASS' : 'NEEDS WORK'} — ${m.driving_faults} minors, ${m.serious_faults} serious, ${m.dangerous_faults} dangerous`,
    );
  }

  if (readiness.weak_areas?.length) {
    lines.push('', 'Focus Areas:');
    for (const w of readiness.weak_areas) {
      lines.push(`- ${w.skill} (${w.rating}/5): ${w.notes}`);
    }
  }

  lines.push('', `Recommendation: ${readiness.ai_recommendation}`);
  return lines.join('\n') + '\n';
}
