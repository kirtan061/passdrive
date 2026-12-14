import React from 'react';
import { Header, Footer, Button } from '@passdrive/shared-ui';

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Web Admin"
        navItems={[
          { label: 'Overview', href: '#overview' },
          { label: 'Instructors', href: '#instructors' },
          { label: 'Packages', href: '#packages' },
          { label: 'Billing', href: '#billing' },
        ]}
        ctaLabel="Manage Academy"
        portalLabel={null}
      />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-16">
        <div className="rounded-3xl bg-white p-8 shadow-card border border-racing-green-100">
          <span className="inline-flex items-center rounded-full bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-700 border border-gold-200">
            Administration Console
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-racing-green-900">
            PassDrive Operations &amp; Fleet Admin
          </h1>
          <p className="mt-2 text-slateink/75 max-w-2xl">
            Manage instructors, lesson packages, postcode coverage zones, and academy revenue from this portal.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="primary">Configure Packages</Button>
            <Button variant="gold">Instructor Roster</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
