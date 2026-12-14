import React from 'react';
import { Header, Footer, Button } from '@passdrive/shared-ui';

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Staff & ADI Portal"
        navItems={[
          { label: 'Daily Diary', href: '#diary' },
          { label: 'My Pupils', href: '#pupils' },
          { label: 'Test Readiness', href: '#readiness' },
        ]}
        ctaLabel="Log Lesson"
        portalLabel={null}
      />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-16">
        <div className="rounded-3xl bg-white p-8 shadow-card border border-racing-green-100">
          <span className="inline-flex items-center rounded-full bg-racing-green-50 px-3 py-1 text-xs font-semibold text-racing-green">
            Instructor &amp; Staff Panel
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-racing-green-900">
            DVSA Instructor Schedule &amp; Assessments
          </h1>
          <p className="mt-2 text-slateink/75 max-w-2xl">
            Track daily lesson pickups, record pupil competency scores, and manage availability slots.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="primary">Today&apos;s Route</Button>
            <Button variant="outline">Update Availability</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
