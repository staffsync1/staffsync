import React from 'react';
import { Check } from 'lucide-react';

const ROWS = [
  {
    n: '01',
    title: 'One directory, zero spreadsheets',
    body:
      'Every employee record — id, department, designation, salary, status — searchable, filterable and always current. Auto-generated IDs like EMP-0004 mean nobody invents their own numbering scheme.',
    bullets: ['Instant search & filters', 'Department & status views', 'Avatar uploads & detail pages'],
    img: '/img/employees.jpg',
    alt: 'Employee directory with search, department and status filters',
  },
  {
    n: '02',
    title: 'Leave that flows itself',
    body:
      'Requests land in the right approver’s queue with one click. Overlaps, entitlements and yearly balances are checked before anyone can submit — and everyone gets notified at every step.',
    bullets: ['Approve or reject with a comment', 'Automatic balance tracking', 'Team & HR approval queues'],
    img: '/img/leave-approvals.jpg',
    alt: 'Leave approvals screen with pending requests',
  },
  {
    n: '03',
    title: 'Answers on demand',
    body:
      'Five report families — headcount, attendance, leave, payroll, performance — built on live aggregations, not exported CSVs. Pick a date range, generate, print.',
    bullets: ['MongoDB aggregations in real time', 'Date-range filtering', 'Print-ready output'],
    img: '/img/reports.jpg',
    alt: 'Reports dashboard with report type selection',
  },
];

const Showcase = () => (
  <section id="modules" className="relative scroll-mt-20 border-t border-line bg-paper py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="reveal text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">Modules</p>
        <h2
          className="reveal mt-4 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.05] tracking-tight text-ink"
          style={{ transitionDelay: '80ms' }}
        >
          See the product, not slides
        </h2>
        <p className="reveal mt-4 text-[16px] text-ink-soft" style={{ transitionDelay: '160ms' }}>
          Real screens from the real app — the same thing your team gets on day one.
        </p>
      </div>

      <div className="mt-16 space-y-20 sm:space-y-24">
        {ROWS.map((r, i) => (
          <div
            key={r.n}
            className={`reveal flex flex-col items-center gap-10 lg:gap-14 ${
              i % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'
            }`}
          >
            {/* Copy */}
            <div className="w-full lg:w-[42%]">
              <span className="font-display text-[15px] italic text-clay">{r.n}</span>
              <h3 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-tight tracking-tight text-ink">
                {r.title}
              </h3>
              <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">{r.body}</p>
              <ul className="mt-6 space-y-2.5">
                {r.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-[14.5px] font-medium text-ink">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-clay-wash text-clay">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            {/* Screenshot */}
            <div className="w-full lg:w-[58%]">
              <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_40px_80px_-40px_rgba(37,39,34,0.4)]">
                <div className="flex h-9 items-center gap-1.5 border-b border-line bg-cream px-4">
                  <span className="h-2 w-2 rounded-full bg-clay-light" />
                  <span className="h-2 w-2 rounded-full bg-line" />
                  <span className="h-2 w-2 rounded-full bg-line" />
                </div>
                <img
                  src={r.img}
                  alt={r.alt}
                  className="block w-full"
                  loading="lazy"
                  width={1152}
                  height={958}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Showcase;
