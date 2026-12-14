import React from 'react';
import { Award, ShieldCheck, Star, Car } from 'lucide-react';

const METRICS = [
  {
    icon: Award,
    value: '92%',
    label: 'Pass Rate',
    detail: 'Nearly double the UK national average',
  },
  {
    icon: ShieldCheck,
    value: 'DVSA Grade A/B',
    label: 'Certified Instructors',
    detail: 'DBS-checked & dual-control accredited',
  },
  {
    icon: Star,
    value: '4.9 / 5.0',
    label: '12,400+ Passes',
    detail: 'Verified Trustpilot & Google learner reviews',
  },
  {
    icon: Car,
    value: '2025 / 2026',
    label: 'Modern Fleet',
    detail: 'Manual & automatic hybrid tuition cars',
  },
];

export function TrustMetricsBanner() {
  return (
    <section
      id="trust-metrics"
      aria-label="PassDrive trust metrics"
      className="bg-racing-green text-white border-y border-gold/30"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="flex items-start gap-4 rounded-2xl bg-racing-green-800/55 p-4 border border-racing-green-700/70"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold-300 border border-gold/35">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-extrabold tracking-tight text-white">
                    {metric.value}
                  </p>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-300">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-xs text-racing-green-100/85">
                    {metric.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default TrustMetricsBanner;
