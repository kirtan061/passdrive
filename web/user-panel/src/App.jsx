import React from 'react';
import { Header, Footer, Button } from '@passdrive/shared-ui';

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-slateink">
      <Header
        appBadge="Pupil Portal"
        navItems={[
          { label: 'My Lessons', href: '#lessons' },
          { label: 'Progress Tracker', href: '#progress' },
          { label: 'Payments', href: '#billing' },
        ]}
        ctaLabel="Book Next Lesson"
        portalLabel={null}
      />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-16">
        <div className="rounded-3xl bg-white p-8 shadow-card border border-racing-green-100">
          <span className="inline-flex items-center rounded-full bg-racing-green-50 px-3 py-1 text-xs font-semibold text-racing-green">
            Pupil Panel
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-racing-green-900">
            Welcome to Your PassDrive Pupil Hub
          </h1>
          <p className="mt-2 text-slateink/75 max-w-2xl">
            Upcoming lessons, DVSA syllabus milestones, and instructor feedback will appear here once pupil authentication is enabled.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="primary">View Schedule</Button>
            <Button variant="outline">Progress Report</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
