import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  CalendarCheck2,
  ClipboardList,
  LogOut,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Button, Footer, Header, createApiClient, getPortalUrls } from '@passdrive/shared-ui';

const api = createApiClient('passdrive_staff_tokens');

const SKILL_CATEGORIES = [
  'Control & Positioning',
  'Junctions & Roundabouts',
  'Manoeuvres & Parking',
  'Roadcraft & Speed',
  'Independent Driving',
];

export function App() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('sarah_adi');
  const [password, setPassword] = useState('PassDrive2026!');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState('diary');
  const [bookings, setBookings] = useState([]);
  const [pupils, setPupils] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [selectedPupilId, setSelectedPupilId] = useState('');
  const [pupilReadiness, setPupilReadiness] = useState(null);
  const [banner, setBanner] = useState('');

  const [skillForm, setSkillForm] = useState({
    category: SKILL_CATEGORIES[1],
    skill_name: 'Multi-Lane Roundabout Lane Discipline',
    rating: 4,
    notes: 'Good anticipation and mirror check on approach.',
  });

  const [mockForm, setMockForm] = useState({
    test_centre: 'Morden Test Centre',
    test_date: new Date().toISOString().slice(0, 10),
    driving_faults: 5,
    serious_faults: 0,
    dangerous_faults: 0,
    examiner_notes: 'Strong independent sat-nav drive.',
  });

  const loadStaffData = useCallback(async () => {
    const [me, bList, pList, eList] = await Promise.all([
      api.request('/api/v1/auth/me/'),
      api.request('/api/v1/bookings/'),
      api.request('/api/v1/pupils/'),
      api.request('/api/v1/staff/enquiries/'),
    ]);
    setUser(me);
    setBookings(bList);
    setPupils(pList);
    setEnquiries(eList);
    if (pList[0]?.user_id) {
      setSelectedPupilId((prev) => prev || String(pList[0].user_id));
    }
  }, []);

  useEffect(() => {
    if (api.hasSession()) {
      loadStaffData().catch(() => {
        api.logout();
        setUser(null);
      });
    }
  }, [loadStaffData]);

  useEffect(() => {
    if (user && selectedPupilId) {
      api
        .request(`/api/v1/progress/readiness/?pupil_id=${selectedPupilId}`)
        .then(setPupilReadiness)
        .catch(() => {});
    }
  }, [user, selectedPupilId]);

  const [authNotice, setAuthNotice] = useState('');

  const handleLogout = useCallback(() => {
    api.logout();
    setUser(null);
    setBookings([]);
    setPupils([]);
    setEnquiries([]);
    setPupilReadiness(null);
    setBanner('');
    setAuthError('');
    setAuthNotice('You have signed out safely.');
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setBusy(true);
    try {
      const me = await api.login(username, password);
      if (!['instructor', 'staff', 'admin'].includes(me.role)) {
        api.logout();
        throw new Error('This portal requires an Instructor, Staff, or Admin account.');
      }
      await loadStaffData();
    } catch (err) {
      api.logout();
      setUser(null);
      setAuthError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteBooking = async (booking) => {
    const notes = window.prompt('Instructor feedback notes for pupil:', booking.lesson_notes || 'Good control and smooth stops.');
    if (notes === null) return;
    await api.request(`/api/v1/bookings/${booking.id}/`, {
      method: 'PATCH',
      body: { status: 'completed', lesson_notes: notes },
    });
    setBanner(`Lesson ${booking.reference} marked completed and pupil notified.`);
    await loadStaffData();
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    if (!selectedPupilId) return;
    await api.request('/api/v1/progress/skills/', {
      method: 'POST',
      body: { pupil: Number(selectedPupilId), ...skillForm, rating: Number(skillForm.rating) },
    });
    setBanner('Skill evaluation recorded and AI Test Readiness recalculated.');
    const refreshed = await api.request(`/api/v1/progress/readiness/?pupil_id=${selectedPupilId}`);
    setPupilReadiness(refreshed);
  };

  const handleSaveMockTest = async (e) => {
    e.preventDefault();
    if (!selectedPupilId) return;
    await api.request('/api/v1/progress/mock-tests/', {
      method: 'POST',
      body: {
        pupil: Number(selectedPupilId),
        ...mockForm,
        driving_faults: Number(mockForm.driving_faults),
        serious_faults: Number(mockForm.serious_faults),
        dangerous_faults: Number(mockForm.dangerous_faults),
      },
    });
    setBanner('Mock driving test logged and pupil AI readiness score updated.');
    const refreshed = await api.request(`/api/v1/progress/readiness/?pupil_id=${selectedPupilId}`);
    setPupilReadiness(refreshed);
  };

  const handleUpdateEnquiry = async (id, status) => {
    await api.request(`/api/v1/staff/enquiries/${id}/`, { method: 'PATCH', body: { status } });
    await loadStaffData();
  };

  const { publicUrl } = getPortalUrls();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Staff & ADI Portal"
        brandHref={publicUrl}
        navItems={
          user
            ? [
                { label: 'Daily Diary', href: '#diary', onClick: () => setTab('diary') },
                { label: 'Evaluate Skills & Mock Test', href: '#evaluate', onClick: () => setTab('evaluate') },
                { label: 'Assessment Enquiries', href: '#enquiries', onClick: () => setTab('enquiries') },
              ]
            : [{ label: 'Public Website', href: publicUrl }]
        }
        ctaLabel={user ? 'Sign Out' : 'Public Site'}
        ctaHref={user ? null : publicUrl}
        onCtaClick={user ? handleLogout : undefined}
        portalLabel={null}
      />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-8 sm:px-6">
        {!user ? (
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-card border border-racing-green-100 space-y-4"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-racing-green-50 px-3 py-1 text-xs font-bold text-racing-green">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
              DVSA Instructor &amp; Staff Login
            </span>
            <h1 className="text-2xl font-extrabold text-racing-green-900">ADI Diary &amp; Evaluation Hub</h1>
            {authNotice && (
              <p className="rounded-xl bg-racing-green-50 border border-racing-green-200 px-3 py-2 text-xs font-semibold text-racing-green-900">
                {authNotice}
              </p>
            )}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ADI Username or Email"
              className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
            />
            {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
            <Button type="submit" variant="primary" className="w-full" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign In as Grade A Instructor (sarah_adi)'}
            </Button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                  DVSA ADI Portal • {user.role.toUpperCase()}
                </p>
                <h1 className="text-2xl font-extrabold text-racing-green-900">
                  Instructor Workspace — {user.full_name}
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'diary', label: `Lesson Diary (${bookings.length})`, icon: CalendarCheck2 },
                  { id: 'evaluate', label: 'Evaluate Skills & Mock Test', icon: Award },
                  { id: 'enquiries', label: `Public Enquiries (${enquiries.length})`, icon: ClipboardList },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                        tab === t.id
                          ? 'bg-racing-green text-white'
                          : 'bg-ivory text-slateink/80 border border-racing-green-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold text-slateink"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {banner && (
              <div className="rounded-2xl border border-racing-green-200 bg-racing-green-50 px-4 py-3 text-xs font-semibold text-racing-green-900">
                {banner}
              </div>
            )}

            {tab === 'diary' && (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-white p-5 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-gold-700">{b.reference}</span>
                      <p className="text-base font-bold text-racing-green-900">
                        {b.pupil_name} — {b.scheduled_date} @ {b.start_time.slice(0, 5)} ({b.duration_hours}h)
                      </p>
                      <p className="text-xs text-slateink/70">
                        Pickup Postcode: <strong>{b.pickup_postcode}</strong> • Status: {b.status.toUpperCase()}
                        {b.lesson_notes ? ` • Notes: ${b.lesson_notes}` : ''}
                      </p>
                    </div>
                    {b.status === 'scheduled' && (
                      <Button variant="primary" size="sm" onClick={() => handleCompleteBooking(b)}>
                        Mark Lesson Completed
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === 'evaluate' && (
              <div className="space-y-6">
                <div className="rounded-3xl bg-white p-5 shadow-card border border-racing-green-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <label className="text-xs font-bold text-racing-green-900">Select Pupil:</label>
                      <select
                        value={selectedPupilId}
                        onChange={(e) => setSelectedPupilId(e.target.value)}
                        className="rounded-xl border border-racing-green-200 px-3.5 py-2 text-xs font-bold"
                      >
                        {pupils.map((p) => (
                          <option key={p.user_id} value={p.user_id}>
                            {p.full_name} ({p.postcode})
                          </option>
                        ))}
                      </select>
                    </div>
                    {pupilReadiness && (
                      <div className="inline-flex items-center gap-2 rounded-xl bg-racing-green-50 px-4 py-2 text-xs font-bold text-racing-green-900 border border-racing-green-200">
                        <TrendingUp className="h-4 w-4 text-racing-green" />
                        AI Test Readiness: {pupilReadiness.readiness_score}% ({pupilReadiness.status_band})
                      </div>
                    )}
                  </div>

                  {Array.isArray(pupilReadiness?.category_breakdown) && (
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-racing-green-100">
                      {pupilReadiness.category_breakdown.map((cat) => (
                        <span
                          key={cat.category}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold border ${
                            cat.status === 'mastered'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : cat.status === 'improving'
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-ivory border-racing-green-100 text-slateink/70'
                          }`}
                        >
                          {cat.category}: {cat.evaluated_skills > 0 ? `${cat.avg_rating}/5` : 'Pending'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <form
                    onSubmit={handleSaveSkill}
                    className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3.5"
                  >
                    <h2 className="text-lg font-extrabold text-racing-green-900">Evaluate Driving Skill (1–5)</h2>
                    <select
                      value={skillForm.category}
                      onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold"
                    >
                      {SKILL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={skillForm.skill_name}
                      onChange={(e) => setSkillForm({ ...skillForm, skill_name: e.target.value })}
                      placeholder="Skill name"
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                    <select
                      value={skillForm.rating}
                      onChange={(e) => setSkillForm({ ...skillForm, rating: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-bold"
                    >
                      <option value="1">1 — Introduced</option>
                      <option value="2">2 — Under Full Guidance</option>
                      <option value="3">3 — Prompted</option>
                      <option value="4">4 — Seldom Prompted</option>
                      <option value="5">5 — Independent Test Standard</option>
                    </select>
                    <textarea
                      rows={3}
                      value={skillForm.notes}
                      onChange={(e) => setSkillForm({ ...skillForm, notes: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                    <Button type="submit" variant="primary" className="w-full">
                      Save Skill Evaluation
                    </Button>
                  </form>

                  <form
                    onSubmit={handleSaveMockTest}
                    className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3.5"
                  >
                    <h2 className="text-lg font-extrabold text-racing-green-900">Record 40-Min Mock Driving Test</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={mockForm.test_centre}
                        onChange={(e) => setMockForm({ ...mockForm, test_centre: e.target.value })}
                        placeholder="DVSA Test Centre"
                        className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                      />
                      <input
                        type="date"
                        required
                        value={mockForm.test_date}
                        onChange={(e) => setMockForm({ ...mockForm, test_date: e.target.value })}
                        className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Minors (&le;15)</label>
                        <input
                          type="number"
                          min="0"
                          value={mockForm.driving_faults}
                          onChange={(e) => setMockForm({ ...mockForm, driving_faults: e.target.value })}
                          className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Serious</label>
                        <input
                          type="number"
                          min="0"
                          value={mockForm.serious_faults}
                          onChange={(e) => setMockForm({ ...mockForm, serious_faults: e.target.value })}
                          className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Dangerous</label>
                        <input
                          type="number"
                          min="0"
                          value={mockForm.dangerous_faults}
                          onChange={(e) => setMockForm({ ...mockForm, dangerous_faults: e.target.value })}
                          className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={mockForm.examiner_notes}
                      onChange={(e) => setMockForm({ ...mockForm, examiner_notes: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                    <Button type="submit" variant="gold" className="w-full">
                      Log Mock Driving Test
                    </Button>
                  </form>
                </div>
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="space-y-3">
                {enquiries.map((eq) => (
                  <div
                    key={eq.id}
                    className="rounded-2xl bg-white p-4 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-racing-green">{eq.reference}</span>
                      <p className="text-sm font-bold text-racing-green-900">
                        {eq.full_name} ({eq.postcode}) — {eq.transmission}
                      </p>
                      <p className="text-xs text-slateink/70">
                        {eq.email} • {eq.phone} • Status: <strong>{eq.status.toUpperCase()}</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {eq.status === 'new' && (
                        <Button size="sm" variant="primary" onClick={() => handleUpdateEnquiry(eq.id, 'contacted')}>
                          Mark Contacted
                        </Button>
                      )}
                      {eq.status !== 'booked' && (
                        <Button size="sm" variant="gold" onClick={() => handleUpdateEnquiry(eq.id, 'booked')}>
                          Mark Booked
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
