import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, CreditCard, LogOut, Package, ShieldCheck, Users } from 'lucide-react';
import { Button, Footer, Header, createApiClient, getPortalUrls } from '@passdrive/shared-ui';

const api = createApiClient('passdrive_admin_tokens');

export function App() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('admin_passdrive');
  const [password, setPassword] = useState('PassDrive2026!');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [packages, setPackages] = useState([]);
  const [payments, setPayments] = useState([]);
  const [banner, setBanner] = useState('');

  const [newInst, setNewInst] = useState({
    username: '',
    email: '',
    password: 'PassDrive2026!',
    first_name: '',
    last_name: '',
    dvsa_grade: 'A',
    adi_badge_number: '',
    transmission: 'both',
    hourly_rate_gbp: '36.00',
    covered_postcodes: 'SW1A, CR0, KT1',
  });

  const loadAdminData = useCallback(async () => {
    const [me, ov, instList, pkgList, payList] = await Promise.all([
      api.request('/api/v1/auth/me/'),
      api.request('/api/v1/admin/overview/'),
      api.request('/api/v1/instructors/'),
      api.request('/api/v1/admin/packages/'),
      api.request('/api/v1/billing/payments/'),
    ]);
    setUser(me);
    setOverview(ov);
    setInstructors(instList);
    setPackages(pkgList);
    setPayments(payList);
  }, []);

  useEffect(() => {
    if (api.hasSession()) {
      loadAdminData().catch(() => {
        api.logout();
        setUser(null);
      });
    }
  }, [loadAdminData]);

  const [authNotice, setAuthNotice] = useState('');

  const handleLogout = useCallback(() => {
    api.logout();
    setUser(null);
    setOverview(null);
    setInstructors([]);
    setPackages([]);
    setPayments([]);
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
      if (!['staff', 'admin'].includes(me.role)) {
        api.logout();
        throw new Error('This console requires a Staff or Admin account (e.g. admin_passdrive).');
      }
      await loadAdminData();
    } catch (err) {
      api.logout();
      setUser(null);
      setAuthError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateInstructor = async (e) => {
    e.preventDefault();
    setBanner('');
    try {
      const created = await api.request('/api/v1/instructors/', { method: 'POST', body: newInst });
      setBanner(`Onboarded DVSA Grade ${created.dvsa_grade} instructor: ${created.full_name}`);
      setNewInst({
        ...newInst,
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        adi_badge_number: '',
      });
      await loadAdminData();
    } catch (err) {
      setBanner(err.message);
    }
  };

  const handleToggleInstructor = async (inst) => {
    await api.request(`/api/v1/instructors/${inst.id}/`, {
      method: 'PATCH',
      body: { is_active: !inst.is_active },
    });
    await loadAdminData();
  };

  const handleTogglePackage = async (pkg) => {
    await api.request(`/api/v1/admin/packages/${pkg.id}/`, {
      method: 'PATCH',
      body: { is_featured: !pkg.is_featured },
    });
    await loadAdminData();
  };

  const { publicUrl } = getPortalUrls();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Web Admin"
        brandHref={publicUrl}
        navItems={
          user
            ? [
                { label: 'Overview', href: '#overview', onClick: () => setTab('overview') },
                { label: 'Instructors', href: '#instructors', onClick: () => setTab('instructors') },
                { label: 'Packages', href: '#packages', onClick: () => setTab('packages') },
                { label: 'Billing', href: '#billing', onClick: () => setTab('billing') },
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-3 py-1 text-xs font-bold text-gold-700 border border-gold-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Academy Admin Console
            </span>
            <h1 className="text-2xl font-extrabold text-racing-green-900">PassDrive Operations Sign In</h1>
            {authNotice && (
              <p className="rounded-xl bg-racing-green-50 border border-racing-green-200 px-3 py-2 text-xs font-semibold text-racing-green-900">
                {authNotice}
              </p>
            )}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Admin Username or Email"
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
              {busy ? 'Authenticating...' : 'Sign In as Operations Admin (admin_passdrive)'}
            </Button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                  PassDrive Fleet &amp; Academy Administration
                </p>
                <h1 className="text-2xl font-extrabold text-racing-green-900">
                  Operations Console — {user.full_name}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'overview', label: 'Executive KPIs', icon: BarChart3 },
                  { id: 'instructors', label: `Instructors (${instructors.length})`, icon: Users },
                  { id: 'packages', label: `Packages (${packages.length})`, icon: Package },
                  { id: 'billing', label: `Billing (${payments.length})`, icon: CreditCard },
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
                  className="inline-flex items-center gap-1 rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-semibold"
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

            {tab === 'overview' && overview && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Active Pupils', value: overview.total_pupils },
                  { label: 'Grade A/B Instructors', value: overview.active_instructors },
                  { label: 'Lesson Bookings', value: `${overview.total_bookings} (${overview.completed_lessons} done)` },
                  { label: 'Paid Revenue (GBP)', value: `£${overview.paid_revenue_gbp}` },
                  { label: 'Pending Invoices', value: `£${overview.pending_revenue_gbp}` },
                  { label: 'Mock Test Pass Rate', value: `${overview.mock_pass_rate}%` },
                  { label: 'Active Postcode Zones', value: overview.coverage_zones },
                  { label: 'New Assessment Enquiries', value: overview.new_enquiries },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl bg-white p-5 shadow-card border border-racing-green-100">
                    <p className="text-xs font-semibold text-slateink/65">{kpi.label}</p>
                    <p className="mt-2 text-2xl font-extrabold text-racing-green-900">{kpi.value}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'instructors' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateInstructor}
                  className="lg:col-span-5 rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3 h-fit"
                >
                  <h2 className="text-lg font-extrabold text-racing-green-900">Onboard DVSA Instructor</h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      placeholder="First name"
                      value={newInst.first_name}
                      onChange={(e) => setNewInst({ ...newInst, first_name: e.target.value })}
                      className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Last name"
                      value={newInst.last_name}
                      onChange={(e) => setNewInst({ ...newInst, last_name: e.target.value })}
                      className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    required
                    placeholder="Username"
                    value={newInst.username}
                    onChange={(e) => setNewInst({ ...newInst, username: e.target.value })}
                    className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={newInst.email}
                    onChange={(e) => setNewInst({ ...newInst, email: e.target.value })}
                    className="w-full rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      placeholder="ADI Badge (e.g. ADI-771200)"
                      value={newInst.adi_badge_number}
                      onChange={(e) => setNewInst({ ...newInst, adi_badge_number: e.target.value })}
                      className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs"
                    />
                    <select
                      value={newInst.dvsa_grade}
                      onChange={(e) => setNewInst({ ...newInst, dvsa_grade: e.target.value })}
                      className="rounded-xl border border-racing-green-200 px-3 py-2 text-xs font-bold"
                    >
                      <option value="A">DVSA Grade A</option>
                      <option value="B">DVSA Grade B</option>
                    </select>
                  </div>
                  <Button type="submit" variant="primary" className="w-full">
                    Add Instructor to Roster
                  </Button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {instructors.map((inst) => (
                    <div
                      key={inst.id}
                      className="rounded-2xl bg-white p-4 shadow-card border border-racing-green-100 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-racing-green-900">
                          {inst.full_name} • DVSA Grade {inst.dvsa_grade} ({inst.adi_badge_number})
                        </p>
                        <p className="text-xs text-slateink/70">
                          £{inst.hourly_rate_gbp}/hr • Postcodes: {inst.covered_postcodes} • {inst.vehicle_model}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={inst.is_active ? 'outline' : 'gold'}
                        onClick={() => handleToggleInstructor(inst)}
                      >
                        {inst.is_active ? 'Active' : 'Inactive'}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'packages' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="rounded-3xl bg-white p-5 shadow-card border border-racing-green-100 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="rounded-full bg-gold-50 px-2.5 py-0.5 text-[11px] font-bold text-gold-700">
                        {pkg.transmission.toUpperCase()}
                      </span>
                      <span className="text-lg font-extrabold text-racing-green-900">£{pkg.price_gbp}</span>
                    </div>
                    <h3 className="text-base font-bold text-racing-green-900">{pkg.name}</h3>
                    <p className="text-xs text-slateink/75">{pkg.summary}</p>
                    <Button
                      size="sm"
                      variant={pkg.is_featured ? 'primary' : 'outline'}
                      className="w-full"
                      onClick={() => handleTogglePackage(pkg)}
                    >
                      {pkg.is_featured ? 'Featured on Homepage' : 'Hidden from Homepage'}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'billing' && (
              <div className="rounded-3xl bg-white p-6 shadow-card border border-racing-green-100 space-y-3">
                <h2 className="text-lg font-extrabold text-racing-green-900">Academy Payment Ledger</h2>
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-ivory p-4 border border-racing-green-100 flex flex-wrap justify-between gap-2 text-xs"
                  >
                    <div>
                      <strong className="text-racing-green-900">{p.invoice_number}</strong> — {p.pupil_name} ({p.description})
                    </div>
                    <div className="font-bold">
                      £{p.amount_gbp} •{' '}
                      <span className={p.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'}>
                        {p.status.toUpperCase()}
                      </span>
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
