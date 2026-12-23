import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import {
  Button,
  Footer,
  Header,
  buildReadinessReportText,
  createApiClient,
  getPortalUrls,
} from '@passdrive/shared-ui';

const api = createApiClient('passdrive_pupil_tokens');

function ReadinessGauge({ score = 0, probability = 0, band = 'Loading...' }) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (Math.min(100, Math.max(0, score)) / 100) * circ;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 112 112" className="h-32 w-32 -rotate-90" aria-hidden="true">
          <circle cx="56" cy="56" r={r} fill="none" stroke="#D4ECEA" strokeWidth="10" />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="#0E4D47"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-2xl font-extrabold text-racing-green-900">{score}%</span>
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gold-700">
            AI Ready
          </span>
        </div>
      </div>

      <div className="space-y-1.5 text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3 py-1 text-xs font-bold text-gold-700 border border-gold-200">
          <Sparkles className="h-3.5 w-3.5" />
          {band}
        </span>
        <p className="text-lg font-bold text-racing-green-900">
          Estimated Pass Probability: <span className="text-racing-green">{probability}%</span>
        </p>
        <p className="text-xs text-slateink/70">
          Computed live from completed lesson hours, DVSA syllabus ratings, and recent mock test faults.
        </p>
      </div>
    </div>
  );
}

export function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [authForm, setAuthForm] = useState({
    username: 'amelia_pupil',
    password: 'PassDrive2026!',
    email: '',
    first_name: '',
    last_name: '',
    phone: '07700 900111',
    postcode: 'SW1A 1AA',
    transmission_preference: 'manual',
  });
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [readiness, setReadiness] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [skills, setSkills] = useState([]);
  const [mockTests, setMockTests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [packages, setPackages] = useState([]);
  const [statusBanner, setStatusBanner] = useState('');

  const [bookingForm, setBookingForm] = useState({
    instructor: '',
    package: '',
    scheduled_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    start_time: '10:00',
    duration_hours: 2,
    pickup_postcode: 'CR0 2AB',
    transmission: 'manual',
  });

  const loadDashboard = useCallback(async () => {
    const [me, rData, bList, sList, mList, pList, nList, iList, pkgList] = await Promise.all([
      api.request('/api/v1/auth/me/'),
      api.request('/api/v1/progress/readiness/'),
      api.request('/api/v1/bookings/'),
      api.request('/api/v1/progress/skills/'),
      api.request('/api/v1/progress/mock-tests/'),
      api.request('/api/v1/billing/payments/'),
      api.request('/api/v1/notifications/'),
      api.request('/api/v1/instructors/', { auth: false }),
      api.request('/api/v1/public/packages/', { auth: false }),
    ]);
    setUser(me);
    setReadiness(rData);
    setBookings(bList);
    setSkills(sList);
    setMockTests(mList);
    setPayments(pList);
    setNotifications(nList);
    setInstructors(iList);
    setPackages(pkgList);
    setBookingForm((prev) => ({
      ...prev,
      instructor: prev.instructor || (iList[0]?.id ? String(iList[0].id) : ''),
      package: prev.package || (pkgList[0]?.id ? String(pkgList[0].id) : ''),
      pickup_postcode: me.postcode || prev.pickup_postcode,
    }));
  }, []);

  useEffect(() => {
    if (api.hasSession()) {
      loadDashboard().catch(() => {
        api.logout();
        setUser(null);
      });
    }
  }, [loadDashboard]);

  const handleLogout = useCallback(() => {
    api.logout();
    setUser(null);
    setReadiness(null);
    setBookings([]);
    setSkills([]);
    setMockTests([]);
    setPayments([]);
    setNotifications([]);
    setStatusBanner('');
    setAuthError('');
    setAuthNotice('You have signed out safely.');
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setBusy(true);
    try {
      if (authMode === 'login') {
        await api.login(authForm.username, authForm.password);
      } else {
        await api.registerPupil({
          username: authForm.username,
          email: authForm.email,
          password: authForm.password,
          first_name: authForm.first_name || 'Student',
          last_name: authForm.last_name,
          phone: authForm.phone,
          postcode: authForm.postcode,
          transmission_preference: authForm.transmission_preference,
        });
      }
      await loadDashboard();
    } catch (err) {
      api.logout();
      setUser(null);
      setAuthError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async () => {
    setAuthError('');
    setAuthNotice('');
    setBusy(true);
    try {
      await api.login('amelia_pupil', 'PassDrive2026!');
      await loadDashboard();
    } catch (err) {
      api.logout();
      setUser(null);
      setAuthError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleBookLesson = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusBanner('');
    try {
      const created = await api.request('/api/v1/bookings/', {
        method: 'POST',
        body: {
          instructor: Number(bookingForm.instructor),
          package: bookingForm.package ? Number(bookingForm.package) : null,
          scheduled_date: bookingForm.scheduled_date,
          start_time: `${bookingForm.start_time}:00`,
          duration_hours: Number(bookingForm.duration_hours),
          pickup_postcode: bookingForm.pickup_postcode,
          transmission: bookingForm.transmission,
        },
      });
      setStatusBanner(`Lesson ${created.reference} confirmed! Pending invoice & notification created.`);
      await loadDashboard();
      setActiveTab('lessons');
    } catch (err) {
      setStatusBanner(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCancelBooking = async (id) => {
    await api.request(`/api/v1/bookings/${id}/`, { method: 'PATCH', body: { status: 'cancelled' } });
    await loadDashboard();
  };

  const handlePayInvoice = async (id) => {
    await api.request(`/api/v1/billing/payments/${id}/pay/`, { method: 'POST', body: { method: 'card' } });
    setStatusBanner('Payment processed securely and receipt notification issued.');
    await loadDashboard();
  };

  const handleMarkNotifRead = async (id) => {
    await api.request(`/api/v1/notifications/${id}/read/`, { method: 'POST' });
    await loadDashboard();
  };

  const handleDownloadReadinessReport = () => {
    if (!readiness) return;
    const text = buildReadinessReportText(user, readiness);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passdrive-readiness-${user?.username || 'pupil'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const { publicUrl } = getPortalUrls();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Pupil Portal"
        brandHref={publicUrl}
        navItems={
          user
            ? [
                { label: 'AI Readiness', href: '#overview', onClick: () => setActiveTab('overview') },
                { label: 'Lessons & Book', href: '#lessons', onClick: () => setActiveTab('lessons') },
                { label: 'Skills & Mock Tests', href: '#skills', onClick: () => setActiveTab('skills') },
                { label: 'Payments', href: '#billing', onClick: () => setActiveTab('billing') },
                { label: `Alerts (${unreadCount})`, href: '#notifications', onClick: () => setActiveTab('notifications') },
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
          <div className="mx-auto max-w-xl rounded-3xl bg-white p-7 sm:p-9 shadow-card border border-racing-green-100 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-racing-green-50 px-3 py-1 text-xs font-bold text-racing-green border border-racing-green-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold" />
                  PassDrive Student Hub
                </span>
                <h1 className="mt-3 text-2xl font-extrabold text-racing-green-900">
                  {authMode === 'login' ? 'Sign in to Your Pupil Hub' : 'Register as a PassDrive Pupil'}
                </h1>
              </div>
              <Button variant="gold" size="sm" onClick={handleDemoLogin} disabled={busy}>
                Demo Pupil Login
              </Button>
            </div>

            <div className="inline-flex rounded-xl bg-ivory p-1 border border-racing-green-100">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`rounded-lg px-4 py-2 text-xs font-bold ${
                  authMode === 'login' ? 'bg-racing-green text-white' : 'text-slateink/70'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
                  authMode === 'register' ? 'bg-racing-green text-white' : 'text-slateink/70'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Pupil Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authNotice && (
                <p className="rounded-xl bg-racing-green-50 border border-racing-green-200 px-3.5 py-2 text-xs font-semibold text-racing-green-900">
                  {authNotice}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slateink/80 mb-1">
                    {authMode === 'login' ? 'Username or Email' : 'Username'}
                  </label>
                  <input
                    required
                    type="text"
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    placeholder={authMode === 'login' ? 'amelia_pupil or email' : 'choose username'}
                    className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slateink/80 mb-1">Password</label>
                  <div className="relative">
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slateink/60 hover:text-racing-green"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {authMode === 'register' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">First Name</label>
                    <input
                      required
                      type="text"
                      value={authForm.first_name}
                      onChange={(e) => setAuthForm({ ...authForm, first_name: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">Last Name</label>
                    <input
                      type="text"
                      value={authForm.last_name}
                      onChange={(e) => setAuthForm({ ...authForm, last_name: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">Email</label>
                    <input
                      required
                      type="email"
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">UK Postcode</label>
                    <input
                      required
                      type="text"
                      value={authForm.postcode}
                      onChange={(e) => setAuthForm({ ...authForm, postcode: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3.5 py-2.5 text-sm uppercase"
                    />
                  </div>
                </div>
              )}

              {authError && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
                  {authError}
                </p>
              )}

              <Button type="submit" variant="primary" className="w-full" disabled={busy}>
                {busy ? 'Authenticating...' : authMode === 'login' ? 'Sign In to Portal' : 'Register & Enter Portal'}
              </Button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pupil Welcome & Tab Navigation */}
            <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                  PassDrive Pupil Hub • {user.postcode || 'UK Learner'}
                </p>
                <h1 className="text-2xl font-extrabold text-racing-green-900">
                  Welcome back, {user.full_name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'overview', label: 'AI Readiness', icon: TrendingUp },
                  { id: 'lessons', label: `Lessons (${bookings.length})`, icon: CalendarCheck2 },
                  { id: 'skills', label: `Skills & Mocks`, icon: Award },
                  { id: 'billing', label: `Payments (${payments.length})`, icon: CreditCard },
                  { id: 'notifications', label: `Alerts (${unreadCount})`, icon: Bell },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-racing-green text-white shadow-sm'
                          : 'bg-ivory text-slateink/80 hover:text-racing-green border border-racing-green-100'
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
                  className="inline-flex items-center gap-1 rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold text-slateink hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {statusBanner && (
              <div className="rounded-2xl border border-racing-green-200 bg-racing-green-50 px-4 py-3 text-xs font-semibold text-racing-green-900">
                {statusBanner}
              </div>
            )}

            {/* OVERVIEW + AI READINESS */}
            {activeTab === 'overview' && readiness && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-6">
                  <ReadinessGauge
                    score={readiness.readiness_score}
                    probability={readiness.pass_probability}
                    band={readiness.status_band}
                  />

                  <div className="space-y-3 pt-2 border-t border-racing-green-100">
                    <p className="text-xs font-bold uppercase tracking-wider text-slateink/60">
                      AI Model Evidence Factors
                    </p>
                    {readiness.factor_breakdown.map((f) => (
                      <div key={f.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{f.label}</span>
                          <span className="text-racing-green">
                            {f.score} / {f.max} pts
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-racing-green-50 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-racing-green"
                            style={{ width: `${Math.round((f.score / f.max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-ivory border border-gold-200 p-4 text-xs leading-relaxed text-racing-green-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <strong className="text-gold-700">AI Examiner Recommendation: </strong>
                      {readiness.ai_recommendation}
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadReadinessReport}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-racing-green-200 bg-white px-3 py-2 text-xs font-bold text-racing-green hover:bg-racing-green hover:text-white transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Report
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-white p-4 shadow-card border border-racing-green-100">
                      <p className="text-xs font-semibold text-slateink/60">Completed Hours</p>
                      <p className="mt-1 text-2xl font-extrabold text-racing-green-900">
                        {readiness.completed_hours} hrs
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 shadow-card border border-racing-green-100">
                      <p className="text-xs font-semibold text-slateink/60">Avg DVSA Skill</p>
                      <p className="mt-1 text-2xl font-extrabold text-gold-700">
                        {readiness.avg_skill_rating} / 5.0
                      </p>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white p-5 shadow-card border border-racing-green-100 space-y-3">
                    <h2 className="text-sm font-bold text-racing-green-900">
                      Focus Areas Before Practical Test
                    </h2>
                    {readiness.weak_areas.length === 0 ? (
                      <p className="text-xs text-racing-green font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        All evaluated DVSA skills are Grade 4 or 5 (Independent Standard).
                      </p>
                    ) : (
                      readiness.weak_areas.map((w) => (
                        <div key={w.skill} className="rounded-xl bg-ivory p-3 border border-racing-green-100 text-xs">
                          <div className="flex justify-between font-bold text-racing-green-900">
                            <span>{w.skill}</span>
                            <span className="text-gold-700">{w.rating}/5</span>
                          </div>
                          <p className="mt-1 text-slateink/70">{w.notes}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {Array.isArray(readiness.category_breakdown) && (
                    <div className="rounded-3xl bg-white p-5 shadow-card border border-racing-green-100 space-y-3">
                      <h2 className="text-sm font-bold text-racing-green-900">
                        DVSA 5-Category Syllabus Coverage
                      </h2>
                      <div className="space-y-2.5">
                        {readiness.category_breakdown.map((cat) => (
                          <div key={cat.category} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-racing-green-900">{cat.category}</span>
                              <span className="font-mono text-[11px] font-bold text-slateink/70">
                                {cat.evaluated_skills > 0 ? `${cat.avg_rating}/5` : 'Pending'}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-racing-green-50 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  cat.status === 'mastered'
                                    ? 'bg-racing-green'
                                    : cat.status === 'improving'
                                      ? 'bg-gold'
                                      : 'bg-racing-green-100'
                                }`}
                                style={{ width: `${cat.mastery_pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BOOK LESSON & SCHEDULE */}
            {activeTab === 'lessons' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleBookLesson}
                  className="lg:col-span-5 rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3.5 h-fit"
                >
                  <h2 className="text-lg font-extrabold text-racing-green-900">Book a Driving Lesson</h2>
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">ADI Instructor</label>
                    <select
                      value={bookingForm.instructor}
                      onChange={(e) => setBookingForm({ ...bookingForm, instructor: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold"
                    >
                      {instructors.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.full_name} (Grade {inst.dvsa_grade} • £{inst.hourly_rate_gbp}/hr)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slateink/80 mb-1">Package (Optional)</label>
                    <select
                      value={bookingForm.package}
                      onChange={(e) => setBookingForm({ ...bookingForm, package: e.target.value })}
                      className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold"
                    >
                      <option value="">Pay As You Go (Hourly)</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (£{p.price_gbp})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slateink/80 mb-1">Date</label>
                      <input
                        type="date"
                        required
                        value={bookingForm.scheduled_date}
                        onChange={(e) => setBookingForm({ ...bookingForm, scheduled_date: e.target.value })}
                        className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slateink/80 mb-1">Start Time</label>
                      <input
                        type="time"
                        required
                        value={bookingForm.start_time}
                        onChange={(e) => setBookingForm({ ...bookingForm, start_time: e.target.value })}
                        className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slateink/80 mb-1">Hours</label>
                      <select
                        value={bookingForm.duration_hours}
                        onChange={(e) => setBookingForm({ ...bookingForm, duration_hours: e.target.value })}
                        className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                      >
                        <option value="2">2 Hours (Standard)</option>
                        <option value="4">4 Hours (Intensive)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slateink/80 mb-1">Pickup Postcode</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.pickup_postcode}
                        onChange={(e) => setBookingForm({ ...bookingForm, pickup_postcode: e.target.value })}
                        className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs uppercase"
                      />
                    </div>
                  </div>
                  <Button type="submit" variant="primary" className="w-full" disabled={busy}>
                    Confirm Lesson Booking
                  </Button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-lg font-extrabold text-racing-green-900">Upcoming &amp; Completed Lessons</h2>
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl bg-white p-4 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-racing-green">{b.reference}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              b.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : b.status === 'cancelled'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-gold-50 text-gold-700'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-racing-green-900">
                          {b.scheduled_date} at {b.start_time.slice(0, 5)} • {b.duration_hours}h w/ {b.instructor_name} (Grade {b.instructor_grade})
                        </p>
                        <p className="text-xs text-slateink/70">
                          Pickup: {b.pickup_postcode} ({b.transmission}){b.lesson_notes ? ` — "${b.lesson_notes}"` : ''}
                        </p>
                      </div>
                      {b.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(b.id)}
                          className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SKILLS & MOCK TESTS */}
            {activeTab === 'skills' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-4">
                  <h2 className="text-lg font-extrabold text-racing-green-900">DVSA Driving Skill Evaluations</h2>
                  {skills.map((s) => (
                    <div key={s.id} className="rounded-2xl bg-ivory p-4 border border-racing-green-100 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold uppercase text-gold-700">{s.category}</span>
                          <p className="text-sm font-bold text-racing-green-900">{s.skill_name}</p>
                        </div>
                        <span className="rounded-full bg-racing-green px-2.5 py-1 text-xs font-bold text-white">
                          {s.rating}/5
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-racing-green-100 overflow-hidden">
                        <div className="h-full bg-racing-green" style={{ width: `${s.rating * 20}%` }} />
                      </div>
                      {s.notes && <p className="text-xs text-slateink/75">{s.notes}</p>}
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-4">
                  <h2 className="text-lg font-extrabold text-racing-green-900">Mock Driving Test Records</h2>
                  {mockTests.map((m) => (
                    <div key={m.id} className="rounded-2xl bg-ivory p-4 border border-racing-green-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-racing-green-900">{m.test_centre}</p>
                          <p className="text-xs text-slateink/70 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {m.test_date} • Examiner: {m.instructor_name}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            m.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.passed ? 'MOCK PASS' : 'NEEDS WORK'}
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs font-semibold">
                        <span>Minors: {m.driving_faults}/15</span>
                        <span>Serious: {m.serious_faults}</span>
                        <span>Dangerous: {m.dangerous_faults}</span>
                      </div>
                      {m.examiner_notes && <p className="text-xs text-slateink/75">{m.examiner_notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PAYMENTS */}
            {activeTab === 'billing' && (
              <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-4">
                <h2 className="text-lg font-extrabold text-racing-green-900">Payments &amp; Invoices</h2>
                <div className="space-y-3">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-ivory p-4 border border-racing-green-100 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-racing-green-900">
                          {p.invoice_number} — {p.description}
                        </p>
                        <p className="text-xs text-slateink/70">
                          Amount: <strong>£{p.amount_gbp}</strong> • Method: {p.method} • Status:{' '}
                          <strong className={p.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'}>
                            {p.status.toUpperCase()}
                          </strong>
                        </p>
                      </div>
                      {p.status === 'pending' && (
                        <Button variant="gold" size="sm" onClick={() => handlePayInvoice(p.id)}>
                          Pay £{p.amount_gbp} Now
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3">
                <h2 className="text-lg font-extrabold text-racing-green-900">Pupil Notifications</h2>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-2xl p-4 border flex items-start justify-between gap-3 ${
                      n.is_read ? 'bg-white border-racing-green-100' : 'bg-racing-green-50 border-racing-green-200'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-racing-green-900">{n.title}</p>
                      <p className="text-xs text-slateink/80 mt-0.5">{n.message}</p>
                    </div>
                    {!n.is_read && (
                      <button
                        type="button"
                        onClick={() => handleMarkNotifRead(n.id)}
                        className="shrink-0 rounded-lg bg-white border border-racing-green-200 px-2.5 py-1 text-[11px] font-bold text-racing-green"
                      >
                        Mark Read
                      </button>
                    )}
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
