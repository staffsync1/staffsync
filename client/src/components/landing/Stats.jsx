import React from 'react';

const STATS = [
  { n: '38', label: 'REST endpoints', sub: 'Every feature, fully API-driven' },
  { n: '4', label: 'Access roles', sub: 'Admin · HR · Manager · Employee' },
  { n: '13', label: 'Modules', sub: 'From auth to analytics' },
  { n: '3', label: 'Live external APIs', sub: 'Holidays · Currency · Quotes' },
];

const Stats = () => (
  <section className="relative overflow-hidden bg-ink py-20 text-paper">
    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-clay/20 blur-[100px]" />
    <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
      <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} className="reveal text-center lg:text-left" style={{ transitionDelay: `${i * 90}ms` }}>
            <p className="font-display text-[clamp(3rem,6vw,4.75rem)] leading-none tracking-tight text-paper">
              {s.n}
            </p>
            <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-clay-light">
              {s.label}
            </p>
            <p className="mt-1.5 text-[13px] text-paper/55">{s.sub}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Stats;
