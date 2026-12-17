const DEMO_DB_KEY = 'passdrive_live_demo_db_v1';

function createInitialDb() {
  const today = new Date();
  const isoOffset = (days) => {
    const d = new Date(today.getTime() + days * 86400000);
    return d.toISOString().slice(0, 10);
  };

  return {
    users: [
      {
        id: 1,
        username: 'admin_passdrive',
        email: 'admin@passdrive.co.uk',
        password: 'PassDrive2026!',
        first_name: 'Oliver',
        last_name: 'Bennett',
        full_name: 'Oliver Bennett',
        role: 'admin',
        phone: '020 3371 7755',
        postcode: 'SW1A 1AA',
      },
      {
        id: 2,
        username: 'sarah_adi',
        email: 'sarah.morgan@passdrive.co.uk',
        password: 'PassDrive2026!',
        first_name: 'Sarah',
        last_name: 'Morgan',
        full_name: 'Sarah Morgan',
        role: 'instructor',
        phone: '07700 900412',
        postcode: 'CR0 2AB',
      },
      {
        id: 3,
        username: 'james_adi',
        email: 'james.thompson@passdrive.co.uk',
        password: 'PassDrive2026!',
        first_name: 'James',
        last_name: 'Thompson',
        full_name: 'James Thompson',
        role: 'instructor',
        phone: '07700 900882',
        postcode: 'E14 5AB',
      },
      {
        id: 4,
        username: 'amelia_pupil',
        email: 'amelia.patel@passdrive.co.uk',
        password: 'PassDrive2026!',
        first_name: 'Amelia',
        last_name: 'Patel',
        full_name: 'Amelia Patel',
        role: 'pupil',
        phone: '07700 900123',
        postcode: 'CR0 2AB',
      },
      {
        id: 5,
        username: 'liam_pupil',
        email: 'liam.okafor@passdrive.co.uk',
        password: 'PassDrive2026!',
        first_name: 'Liam',
        last_name: 'Okafor',
        full_name: 'Liam Okafor',
        role: 'pupil',
        phone: '07700 900555',
        postcode: 'E14 5AB',
      },
    ],
    instructors: [
      {
        id: 1,
        user_id: 2,
        username: 'sarah_adi',
        full_name: 'Sarah Morgan',
        email: 'sarah.morgan@passdrive.co.uk',
        phone: '07700 900412',
        dvsa_grade: 'A',
        adi_badge_number: 'ADI-482910',
        transmission: 'both',
        hourly_rate_gbp: '36.00',
        covered_postcodes: 'SW1A, CR0, KT1, SM1',
        vehicle_model: 'Volkswagen Golf 2025 (Dual Control)',
        rating: '4.96',
        is_active: true,
      },
      {
        id: 2,
        user_id: 3,
        username: 'james_adi',
        full_name: 'James Thompson',
        email: 'james.thompson@passdrive.co.uk',
        phone: '07700 900882',
        dvsa_grade: 'A',
        adi_badge_number: 'ADI-591024',
        transmission: 'automatic',
        hourly_rate_gbp: '38.00',
        covered_postcodes: 'E14, E1, SE1, N1',
        vehicle_model: 'Kia Niro EV (Dual Control Auto)',
        rating: '4.91',
        is_active: true,
      },
    ],
    packages: [
      {
        id: 1,
        slug: 'starter-assessment',
        name: '2-Hour Starter Assessment',
        transmission: 'manual',
        hours: 2,
        price_gbp: '72.00',
        hourly_rate_gbp: '36.00',
        badge: 'Starter Pack',
        summary: '2-hour diagnostic assessment drive with a DVSA Grade A/B instructor and tailored pass plan.',
        highlights: ['Door-to-door home pickup', 'Personal syllabus roadmap', 'Practical test timeline'],
        is_featured: true,
        is_active: true,
        display_order: 1,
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
        summary: 'Build smooth city control, roundabout judgement, and manoeuvre precision.',
        highlights: ['Save £30 vs pay-as-you-go rate', 'Free digital pupil progress log', 'Priority evening & weekend slots'],
        is_featured: true,
        is_active: true,
        display_order: 2,
      },
      {
        id: 3,
        slug: 'intensive-20-hour',
        name: '20-Hour Fast-Track Intensive',
        transmission: 'manual',
        hours: 20,
        price_gbp: '660.00',
        hourly_rate_gbp: '33.00',
        badge: 'Test Ready',
        summary: 'Accelerated syllabus progression designed for pupils targeting a practical pass in 3–5 weeks.',
        highlights: ['Includes 2 full 40-min mock tests', 'Test-day instructor car cover priority', 'Lowest £33.00/hr tuition rate'],
        is_featured: true,
        is_active: true,
        display_order: 3,
      },
    ],
    bookings: [
      {
        id: 1,
        reference: 'BK-D40FC743',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-21),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Cockpit drill, moving off smoothly, and left/right junction turns.',
      },
      {
        id: 2,
        reference: 'BK-CF6BC11F',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-18),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Multi-lane roundabouts & MSM routine.',
      },
      {
        id: 3,
        reference: 'BK-ED680231',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-14),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Parallel parking & blindspot checks.',
      },
      {
        id: 4,
        reference: 'BK-81E7DC9F',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-11),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Dual carriageway merging at 50-70mph.',
      },
      {
        id: 5,
        reference: 'BK-16C840E5',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-7),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Emergency stop & bay reversing.',
      },
      {
        id: 6,
        reference: 'BK-CE669A93',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(-4),
        start_time: '10:00:00',
        duration_hours: 4,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'completed',
        lesson_notes: 'Full 40-minute sat-nav independent driving simulation.',
      },
      {
        id: 7,
        reference: 'BK-A60535FE',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        instructor_grade: 'A',
        package: 2,
        package_name: '10-Hour Confidence Block',
        scheduled_date: isoOffset(3),
        start_time: '09:30:00',
        duration_hours: 2,
        pickup_postcode: 'CR0 2AB',
        transmission: 'manual',
        status: 'scheduled',
        lesson_notes: 'Pre-test roundabout & sat-nav route polish.',
      },
      {
        id: 8,
        reference: 'BK-F11209BA',
        pupil: 5,
        pupil_name: 'Liam Okafor',
        instructor: 2,
        instructor_name: 'James Thompson',
        instructor_grade: 'A',
        package: 1,
        package_name: '2-Hour Starter Assessment',
        scheduled_date: isoOffset(2),
        start_time: '14:00:00',
        duration_hours: 2,
        pickup_postcode: 'E14 5AB',
        transmission: 'automatic',
        status: 'scheduled',
        lesson_notes: 'EV automatic assessment in Canary Wharf.',
      },
    ],
    skills: [
      {
        id: 1,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        category: 'Control & Positioning',
        skill_name: 'Clutch Control & Moving Off',
        rating: 5,
        notes: 'Consistent smooth bite-point on hill starts.',
        evaluated_at: new Date().toISOString(),
      },
      {
        id: 2,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        category: 'Junctions & Roundabouts',
        skill_name: 'Multi-Lane Roundabouts',
        rating: 4,
        notes: 'Strong lane discipline; check left mirror earlier exiting.',
        evaluated_at: new Date().toISOString(),
      },
      {
        id: 3,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        category: 'Manoeuvres & Parking',
        skill_name: 'Parallel & Bay Parking',
        rating: 4,
        notes: 'Accurate 3-point reference lines; keep pace slow.',
        evaluated_at: new Date().toISOString(),
      },
      {
        id: 4,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        category: 'Roadcraft & Speed',
        skill_name: 'Hazard Anticipation & Speed',
        rating: 5,
        notes: 'Early braking on approach to pedestrian crossings.',
        evaluated_at: new Date().toISOString(),
      },
      {
        id: 5,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        category: 'Independent Driving',
        skill_name: 'Sat-Nav Independent Driving',
        rating: 3,
        notes: 'Occasionally hesitates at unfamiliar spiral roundabouts.',
        evaluated_at: new Date().toISOString(),
      },
    ],
    mockTests: [
      {
        id: 1,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        test_centre: 'Morden Test Centre',
        test_date: isoOffset(-3),
        driving_faults: 4,
        serious_faults: 0,
        dangerous_faults: 0,
        passed: true,
        examiner_notes: 'Clean mock pass! Only 4 minor observation prompts across 40 mins.',
      },
      {
        id: 2,
        pupil: 4,
        pupil_name: 'Amelia Patel',
        instructor: 1,
        instructor_name: 'Sarah Morgan',
        test_centre: 'Morden Test Centre',
        test_date: isoOffset(-10),
        driving_faults: 9,
        serious_faults: 1,
        dangerous_faults: 0,
        passed: false,
        examiner_notes: '1 serious for late mirror check changing lanes on A24; otherwise steady.',
      },
    ],
    payments: [
      {
        id: 1,
        invoice_number: 'INV-35AFA0D',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        booking: 7,
        booking_reference: 'BK-A60535FE',
        description: '2h Pre-Test Mock Polish (BK-A60535FE)',
        amount_gbp: '72.00',
        method: 'card',
        status: 'pending',
        paid_at: null,
      },
      {
        id: 2,
        invoice_number: 'INV-E8F19BF',
        pupil: 4,
        pupil_name: 'Amelia Patel',
        booking: null,
        booking_reference: null,
        description: '10-Hour Confidence Block (Manual)',
        amount_gbp: '360.00',
        method: 'card',
        status: 'paid',
        paid_at: new Date(Date.now() - 86400000 * 20).toISOString(),
      },
    ],
    notifications: [
      {
        id: 1,
        user: 4,
        title: 'AI Readiness Reached 83% (DVSA Test Ready)',
        message: 'Following your clean mock test (4 minor faults, 0 serious), your practical pass readiness is now 83%.',
        category: 'progress',
        is_read: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        user: 4,
        title: 'Upcoming Lesson Confirmed',
        message: '2h manual lesson with Sarah Morgan (Grade A) at CR0 2AB.',
        category: 'booking',
        is_read: false,
        created_at: new Date().toISOString(),
      },
    ],
    enquiries: [
      {
        id: 1,
        reference: 'PD-52C9D999',
        full_name: 'Chloe Edwards',
        email: 'chloe.edwards@example.co.uk',
        phone: '07700 900391',
        postcode: 'SW1A 1AA',
        transmission: 'manual',
        package_slug: 'starter-assessment',
        package_name: '2-Hour Starter Assessment',
        preferred_slot: 'weekend',
        notes: 'Beginner pupil near Westminster.',
        status: 'new',
      },
    ],
  };
}

function readDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = createInitialDb();
  writeDb(initial);
  return initial;
}

function writeDb(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function computeReadiness(db, pupilId) {
  const completedHours = db.bookings
    .filter((b) => b.pupil === pupilId && b.status === 'completed')
    .reduce((s, b) => s + Number(b.duration_hours || 0), 0);
  const scheduledHours = db.bookings
    .filter((b) => b.pupil === pupilId && b.status === 'scheduled')
    .reduce((s, b) => s + Number(b.duration_hours || 0), 0);

  const pupilSkills = db.skills.filter((s) => s.pupil === pupilId);
  const avgRating = pupilSkills.length
    ? pupilSkills.reduce((s, ev) => s + Number(ev.rating || 0), 0) / pupilSkills.length
    : 0;
  const weakAreas = pupilSkills
    .filter((ev) => ev.rating <= 3)
    .slice(0, 4)
    .map((ev) => ({
      skill: ev.skill_name,
      category: ev.category,
      rating: ev.rating,
      notes: ev.notes || 'Practice more with instructor.',
    }));

  const hoursScore = Math.round(Math.min(1, completedHours / 30) * 250) / 10;
  const skillScore = avgRating >= 1 ? Math.round(Math.max(0, Math.min(40, ((avgRating - 1) / 4) * 40)) * 10) / 10 : 0;

  const latestMock = db.mockTests.find((m) => m.pupil === pupilId) || null;
  let mockScore = 0;
  if (latestMock) {
    if (latestMock.serious_faults === 0 && latestMock.dangerous_faults === 0) {
      mockScore = Math.max(12, Math.round((35 - Math.min(22, latestMock.driving_faults * 1.1)) * 10) / 10);
    } else {
      mockScore = Math.max(4, Math.round((16 - latestMock.serious_faults * 5 - latestMock.dangerous_faults * 8) * 10) / 10);
    }
  }

  const readinessScore = Math.min(100, Math.max(0, Math.round(hoursScore + skillScore + mockScore)));
  let statusBand = 'Foundation Phase';
  let passProb = Math.max(12, readinessScore);
  let rec = 'Complete core dual-control hours and log instructor skill evaluations to calibrate your readiness model.';
  if (readinessScore >= 82) {
    statusBand = 'DVSA Test Ready';
    passProb = Math.min(96, 78 + (readinessScore - 82));
    rec = 'You are performing at DVSA test standard. Focus on calm mirror-signal checks and book your practical slot.';
  } else if (readinessScore >= 64) {
    statusBand = 'Approaching Test Standard';
    passProb = 56 + (readinessScore - 64);
    rec = 'Strong progress. Target remaining Grade <=3 syllabus manoeuvres and run one full 40-minute mock test.';
  } else if (readinessScore >= 38) {
    statusBand = 'Building Consistency';
    passProb = 30 + (readinessScore - 38);
    rec = 'Keep building independent junction and roundabout confidence before scheduling your practical test.';
  }

  return {
    pupil_id: pupilId,
    readiness_score: readinessScore,
    pass_probability: passProb,
    status_band: statusBand,
    completed_hours: completedHours,
    scheduled_hours: scheduledHours,
    avg_skill_rating: Number(avgRating.toFixed(2)),
    weak_areas: weakAreas,
    latest_mock: latestMock,
    factor_breakdown: [
      { label: 'Practical Lesson Hours', score: hoursScore, max: 25 },
      { label: 'DVSA Syllabus Mastery', score: skillScore, max: 40 },
      { label: 'Mock Test Fault Score', score: mockScore, max: 35 },
    ],
    ai_recommendation: rec,
  };
}

function getDemoUser(db, token) {
  if (!token || !token.startsWith('demo-user-')) return null;
  const id = Number(token.replace('demo-user-', ''));
  return db.users.find((u) => u.id === id) || null;
}

export async function handleDemoRequest(path, { method = 'GET', body, token } = {}) {
  const db = readDb();
  const [cleanPath, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const currentUser = getDemoUser(db, token);

  if (cleanPath === '/api/v1/auth/token/' && method === 'POST') {
    const ident = (body?.username || '').trim().toLowerCase();
    const pwd = body?.password || '';
    const found = db.users.find(
      (u) => (u.username.toLowerCase() === ident || u.email.toLowerCase() === ident) && u.password === pwd,
    );
    if (!found) throw new Error('No active account found with the given credentials');
    const tok = `demo-user-${found.id}`;
    return { access: tok, refresh: tok };
  }

  if (cleanPath === '/api/v1/auth/register/' && method === 'POST') {
    const username = (body?.username || '').trim();
    const email = (body?.email || '').trim().toLowerCase();
    if (!username || !email) throw new Error('Username and email are required.');
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('Username already registered.');
    }
    const id = Math.max(0, ...db.users.map((u) => u.id)) + 1;
    const newUser = {
      id,
      username,
      email,
      password: body.password,
      first_name: body.first_name || 'Student',
      last_name: body.last_name || '',
      full_name: `${body.first_name || 'Student'} ${body.last_name || ''}`.trim(),
      role: 'pupil',
      phone: body.phone || '',
      postcode: (body.postcode || 'SW1A 1AA').toUpperCase(),
    };
    db.users.push(newUser);
    db.notifications.unshift({
      id: Date.now(),
      user: id,
      title: 'Welcome to PassDrive UK',
      message: 'Your pupil account is ready. Book your starter assessment and track DVSA milestones live.',
      category: 'system',
      is_read: false,
      created_at: new Date().toISOString(),
    });
    writeDb(db);
    const tok = `demo-user-${id}`;
    return { user: newUser, access: tok, refresh: tok };
  }

  if (cleanPath === '/api/v1/public/packages/') {
    return db.packages.filter((p) => p.is_active && p.is_featured);
  }

  if (cleanPath === '/api/v1/instructors/' && method === 'GET') {
    return currentUser?.role === 'admin' ? db.instructors : db.instructors.filter((i) => i.is_active);
  }

  if (!currentUser) throw new Error('Authentication credentials were not provided.');

  if (cleanPath === '/api/v1/auth/me/') {
    return currentUser;
  }

  if (cleanPath === '/api/v1/pupils/') {
    if (!['instructor', 'staff', 'admin'].includes(currentUser.role)) {
      throw new Error('You do not have permission to perform this action.');
    }
    return db.users
      .filter((u) => u.role === 'pupil')
      .map((u) => ({ user_id: u.id, username: u.username, full_name: u.full_name, postcode: u.postcode }));
  }

  if (cleanPath === '/api/v1/bookings/') {
    if (method === 'GET') {
      if (['admin', 'staff'].includes(currentUser.role)) return db.bookings;
      if (currentUser.role === 'instructor') {
        const myInst = db.instructors.find((i) => i.user_id === currentUser.id);
        return myInst ? db.bookings.filter((b) => b.instructor === myInst.id) : db.bookings;
      }
      return db.bookings.filter((b) => b.pupil === currentUser.id);
    }
    if (method === 'POST') {
      const inst = db.instructors.find((i) => i.id === Number(body.instructor)) || db.instructors[0];
      const pkg = db.packages.find((p) => p.id === Number(body.package)) || null;
      const ref = `BK-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
      const created = {
        id: Math.max(0, ...db.bookings.map((b) => b.id)) + 1,
        reference: ref,
        pupil: currentUser.id,
        pupil_name: currentUser.full_name,
        instructor: inst.id,
        instructor_name: inst.full_name,
        instructor_grade: inst.dvsa_grade,
        package: pkg?.id || null,
        package_name: pkg?.name || null,
        scheduled_date: body.scheduled_date,
        start_time: body.start_time,
        duration_hours: Number(body.duration_hours || 2),
        pickup_postcode: (body.pickup_postcode || currentUser.postcode).toUpperCase(),
        transmission: body.transmission || 'manual',
        status: 'scheduled',
        lesson_notes: '',
      };
      db.bookings.unshift(created);
      const amount = pkg ? Number(pkg.price_gbp) : Number(inst.hourly_rate_gbp) * created.duration_hours;
      db.payments.unshift({
        id: Math.max(0, ...db.payments.map((p) => p.id)) + 1,
        invoice_number: `INV-${Math.random().toString(16).slice(2, 9).toUpperCase()}`,
        pupil: currentUser.id,
        pupil_name: currentUser.full_name,
        booking: created.id,
        booking_reference: ref,
        description: `Driving Lesson (${created.duration_hours}h) — ${ref}`,
        amount_gbp: amount.toFixed(2),
        method: 'card',
        status: 'pending',
        paid_at: null,
      });
      db.notifications.unshift({
        id: Date.now(),
        user: currentUser.id,
        title: `Lesson Confirmed (${ref})`,
        message: `${created.duration_hours}h ${created.transmission} lesson on ${created.scheduled_date} with ${inst.full_name}.`,
        category: 'booking',
        is_read: false,
        created_at: new Date().toISOString(),
      });
      writeDb(db);
      return created;
    }
  }

  const bookingMatch = cleanPath.match(/^\/api\/v1\/bookings\/(\d+)\/$/);
  if (bookingMatch && method === 'PATCH') {
    const item = db.bookings.find((b) => b.id === Number(bookingMatch[1]));
    if (!item) throw new Error('Booking not found.');
    Object.assign(item, body);
    writeDb(db);
    return item;
  }

  if (cleanPath === '/api/v1/progress/skills/') {
    if (method === 'GET') {
      return currentUser.role === 'pupil' ? db.skills.filter((s) => s.pupil === currentUser.id) : db.skills;
    }
    if (method === 'POST') {
      const pupilObj = db.users.find((u) => u.id === Number(body.pupil));
      const ev = {
        id: Date.now(),
        pupil: Number(body.pupil),
        pupil_name: pupilObj?.full_name || 'Pupil',
        instructor_name: currentUser.full_name,
        category: body.category,
        skill_name: body.skill_name,
        rating: Number(body.rating),
        notes: body.notes || '',
        evaluated_at: new Date().toISOString(),
      };
      db.skills.unshift(ev);
      writeDb(db);
      return ev;
    }
  }

  if (cleanPath === '/api/v1/progress/mock-tests/') {
    if (method === 'GET') {
      return currentUser.role === 'pupil' ? db.mockTests.filter((m) => m.pupil === currentUser.id) : db.mockTests;
    }
    if (method === 'POST') {
      const pupilObj = db.users.find((u) => u.id === Number(body.pupil));
      const rec = {
        id: Date.now(),
        pupil: Number(body.pupil),
        pupil_name: pupilObj?.full_name || 'Pupil',
        instructor_name: currentUser.full_name,
        test_centre: body.test_centre,
        test_date: body.test_date,
        driving_faults: Number(body.driving_faults || 0),
        serious_faults: Number(body.serious_faults || 0),
        dangerous_faults: Number(body.dangerous_faults || 0),
        passed: Number(body.serious_faults || 0) === 0 && Number(body.dangerous_faults || 0) === 0 && Number(body.driving_faults || 0) <= 15,
        examiner_notes: body.examiner_notes || '',
      };
      db.mockTests.unshift(rec);
      writeDb(db);
      return rec;
    }
  }

  if (cleanPath === '/api/v1/progress/readiness/') {
    const targetId = params.get('pupil_id') && ['instructor', 'staff', 'admin'].includes(currentUser.role)
      ? Number(params.get('pupil_id'))
      : currentUser.id;
    return computeReadiness(db, targetId);
  }

  if (cleanPath === '/api/v1/billing/payments/') {
    return ['admin', 'staff'].includes(currentUser.role)
      ? db.payments
      : db.payments.filter((p) => p.pupil === currentUser.id);
  }

  const payMatch = cleanPath.match(/^\/api\/v1\/billing\/payments\/(\d+)\/pay\/$/);
  if (payMatch && method === 'POST') {
    const inv = db.payments.find((p) => p.id === Number(payMatch[1]));
    if (!inv) throw new Error('Invoice not found.');
    inv.status = 'paid';
    inv.paid_at = new Date().toISOString();
    db.notifications.unshift({
      id: Date.now(),
      user: inv.pupil,
      title: `Payment Received (${inv.invoice_number})`,
      message: `£${inv.amount_gbp} paid via Card for ${inv.description}.`,
      category: 'billing',
      is_read: false,
      created_at: new Date().toISOString(),
    });
    writeDb(db);
    return inv;
  }

  if (cleanPath === '/api/v1/notifications/') {
    return db.notifications.filter((n) => n.user === currentUser.id);
  }

  const notifMatch = cleanPath.match(/^\/api\/v1\/notifications\/(\d+)\/read\/$/);
  if (notifMatch && method === 'POST') {
    const notif = db.notifications.find((n) => n.id === Number(notifMatch[1]));
    if (notif) notif.is_read = true;
    writeDb(db);
    return notif || {};
  }

  if (cleanPath === '/api/v1/staff/enquiries/') {
    if (!['instructor', 'staff', 'admin'].includes(currentUser.role)) {
      throw new Error('You do not have permission to perform this action.');
    }
    return db.enquiries;
  }

  const enqMatch = cleanPath.match(/^\/api\/v1\/staff\/enquiries\/(\d+)\/$/);
  if (enqMatch && method === 'PATCH') {
    const enq = db.enquiries.find((e) => e.id === Number(enqMatch[1]));
    if (enq && body?.status) enq.status = body.status;
    writeDb(db);
    return enq || {};
  }

  if (cleanPath === '/api/v1/instructors/' && method === 'POST') {
    if (!['staff', 'admin'].includes(currentUser.role)) throw new Error('Admin access required.');
    const inst = {
      id: Math.max(0, ...db.instructors.map((i) => i.id)) + 1,
      user_id: Date.now(),
      username: body.username,
      full_name: `${body.first_name} ${body.last_name || ''}`.trim(),
      email: body.email,
      dvsa_grade: body.dvsa_grade || 'A',
      adi_badge_number: body.adi_badge_number,
      transmission: body.transmission || 'both',
      hourly_rate_gbp: body.hourly_rate_gbp || '36.00',
      covered_postcodes: body.covered_postcodes || 'SW1A, CR0',
      vehicle_model: 'Volkswagen Golf (Dual Control)',
      rating: '4.90',
      is_active: true,
    };
    db.instructors.push(inst);
    writeDb(db);
    return inst;
  }

  const instMatch = cleanPath.match(/^\/api\/v1\/instructors\/(\d+)\/$/);
  if (instMatch && method === 'PATCH') {
    const inst = db.instructors.find((i) => i.id === Number(instMatch[1]));
    if (inst) Object.assign(inst, body);
    writeDb(db);
    return inst || {};
  }

  if (cleanPath === '/api/v1/admin/overview/') {
    if (!['staff', 'admin'].includes(currentUser.role)) throw new Error('Admin access required.');
    const paid = db.payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount_gbp), 0);
    const pending = db.payments.filter((p) => p.status === 'pending').reduce((s, p) => s + Number(p.amount_gbp), 0);
    const mocks = db.mockTests.length;
    const passed = db.mockTests.filter((m) => m.passed).length;
    return {
      total_pupils: db.users.filter((u) => u.role === 'pupil').length,
      active_instructors: db.instructors.filter((i) => i.is_active).length,
      total_bookings: db.bookings.length,
      completed_lessons: db.bookings.filter((b) => b.status === 'completed').length,
      new_enquiries: db.enquiries.filter((e) => e.status === 'new').length,
      coverage_zones: 19,
      active_packages: db.packages.filter((p) => p.is_active).length,
      paid_revenue_gbp: paid.toFixed(2),
      pending_revenue_gbp: pending.toFixed(2),
      mock_pass_rate: mocks ? Math.round((passed / mocks) * 100) : 92,
    };
  }

  if (cleanPath === '/api/v1/admin/packages/') {
    return db.packages;
  }

  const pkgMatch = cleanPath.match(/^\/api\/v1\/admin\/packages\/(\d+)\/$/);
  if (pkgMatch && method === 'PATCH') {
    const pkg = db.packages.find((p) => p.id === Number(pkgMatch[1]));
    if (pkg) Object.assign(pkg, body);
    writeDb(db);
    return pkg || {};
  }

  throw new Error(`Demo endpoint not found: ${cleanPath}`);
}
