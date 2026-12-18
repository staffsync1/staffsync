import React from 'react';
import { Check } from 'lucide-react';

const ROLES = [
  {
    role: 'Admin',
    img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&crop=faces&w=600&h=450&q=80',
    alt: 'Administrator',
    perks: ['User management & roles', 'Full organization visibility', 'Reports across every module'],
  },
  {
    role: 'HR',
    img: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&crop=faces&w=600&h=450&q=80',
    alt: 'HR professional',
    perks: ['Employee lifecycle, end to end', 'Leave approvals & payroll runs', 'Company-wide announcements'],
  },
  {
    role: 'Manager',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=600&h=450&q=80',
    alt: 'Team manager',
    perks: ['Your team’s attendance at a glance', 'Approve or reject leave', 'Write performance reviews'],
  },
  {
    role: 'Employee',
    img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&crop=faces&w=600&h=450&q=80',
    alt: 'Team member',
    perks: ['Check in from anywhere', 'Apply leave in seconds', 'Payslips, reviews & notifications'],
  },
];

const Roles = () => (
  <section id="roles" className="relative scroll-mt-20 border-t border-line bg-cream py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="reveal text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">
          Role-based by design
        </p>
        <h2
          className="reveal mt-4 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.05] tracking-tight text-ink"
          style={{ transitionDelay: '80ms' }}
        >
          One product, four perspectives
        </h2>
        <p className="reveal mt-4 text-[16px] text-ink-soft" style={{ transitionDelay: '160ms' }}>
          Permissions are enforced on the server, from the database — never
          trusted from the browser. Everyone sees exactly what they should.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r, i) => (
          <div
            key={r.role}
            className="reveal group overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-[0_30px_60px_-40px_rgba(37,39,34,0.5)]"
            style={{ transitionDelay: `${i * 90}ms` }}
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={r.img}
                alt={r.alt}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
              <span className="absolute bottom-3 left-4 font-display text-[26px] leading-none text-paper">
                {r.role}
              </span>
            </div>
            <ul className="space-y-2.5 p-5">
              {r.perks.map((p) => (
                <li key={p} className="flex items-start gap-2 text-[13.5px] leading-snug text-ink-soft">
                  <Check size={14} strokeWidth={3} className="mt-0.5 shrink-0 text-clay" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Roles;
