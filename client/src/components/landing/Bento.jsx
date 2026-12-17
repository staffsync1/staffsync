import React from 'react';
import {
  Clock, CheckCircle2, Wallet, BellRing, BarChart3, Plane, ArrowUpRight,
} from 'lucide-react';

const SectionHead = ({ eyebrow, title, sub }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="reveal text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">{eyebrow}</p>
    <h2
      className="reveal mt-4 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.05] tracking-tight text-ink"
      style={{ transitionDelay: '80ms' }}
    >
      {title}
    </h2>
    {sub && (
      <p className="reveal mt-4 text-[16px] leading-relaxed text-ink-soft" style={{ transitionDelay: '160ms' }}>
        {sub}
      </p>
    )}
  </div>
);

const Card = ({ className = '', children, delay = 0 }) => (
  <div
    className={`reveal relative overflow-hidden rounded-2xl border border-line bg-white p-6 ${className}`}
    style={{ transitionDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

const CardTitle = ({ icon: Icon, children }) => (
  <div className="mb-4 flex items-center gap-2.5">
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-clay-wash text-clay">
      <Icon size={15} />
    </span>
    <h3 className="font-display text-[22px] leading-none tracking-tight text-ink">{children}</h3>
  </div>
);

const Bento = () => (
  <section id="features" className="relative scroll-mt-20 bg-paper py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      <SectionHead
        eyebrow="Why StaffSync"
        title="Everything HR, in one place"
        sub="No tab-hopping between spreadsheets, chat threads and paper forms. The whole employee lifecycle — from offer letter to final payslip."
      />

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {/* A — Attendance (wide) */}
        <Card className="md:col-span-2" delay={0}>
          <CardTitle icon={Clock}>Attendance that runs itself</CardTitle>
          <p className="mb-5 text-[14.5px] leading-relaxed text-ink-soft">
            One tap to check in, late detection after 09:30, one record per day —
            enforced by the database, not by trust.
          </p>
          {/* Live mock */}
          <div className="space-y-2.5 rounded-xl border border-line bg-paper p-4">
            {[
              { n: 'John Carter', id: 'EMP-0004', t: '09:14', s: 'checked in', ok: true },
              { n: 'Emily Davis', id: 'EMP-0005', t: '09:02', s: 'on time', ok: true },
              { n: 'Michael Brown', id: 'EMP-0006', t: '09:41', s: 'late', ok: false },
            ].map((r) => (
              <div key={r.id} className="flex items-center gap-3 rounded-lg border border-line bg-white px-3.5 py-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                  {r.n.split(' ').map((w) => w[0]).join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{r.n}</p>
                  <p className="text-[11px] text-ink-faint">{r.id}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    r.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {r.t} · {r.s}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* C — Photo (tall) */}
        <Card className="min-h-[320px] md:row-span-2" delay={100}>
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80"
            alt="A team collaborating around a table"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="font-display text-[26px] leading-tight text-paper">
              Built for teams of four — or four hundred.
            </p>
            <p className="mt-2 text-[13px] text-paper/75">
              The same workspace scales from your first hire to your fiftieth department.
            </p>
          </div>
        </Card>

        {/* B — Leave */}
        <Card delay={150}>
          <CardTitle icon={Plane}>Leave in two clicks</CardTitle>
          <p className="mb-4 text-[14.5px] leading-relaxed text-ink-soft">
            Apply → approve → done. Balances, overlaps and entitlements checked automatically.
          </p>
          <div className="rounded-xl border border-line bg-paper p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-ink">Priya Sharma</p>
                <p className="text-[11.5px] text-ink-faint">Casual · Dec 11–12</p>
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                pending
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="flex-1 rounded-full bg-ink px-3 py-2 text-center text-[12px] font-semibold text-paper">
                Approve
              </span>
              <span className="flex-1 rounded-full border border-ink/20 px-3 py-2 text-center text-[12px] font-semibold text-ink-soft">
                Reject
              </span>
            </div>
          </div>
        </Card>

        {/* D — Payroll */}
        <Card delay={200}>
          <CardTitle icon={Wallet}>Payroll you can defend</CardTitle>
          <p className="mb-4 text-[14.5px] leading-relaxed text-ink-soft">
            Generate, process, pay — with the math shown, never hidden.
          </p>
          <div className="rounded-xl border border-line bg-paper p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Net pay</p>
            <p className="font-display text-[38px] leading-none tracking-tight text-ink">$5,240</p>
            <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12.5px] text-ink-soft">
              <div className="flex justify-between"><span>Base salary</span><span>$4,800</span></div>
              <div className="flex justify-between"><span>+ Allowances</span><span>$640</span></div>
              <div className="flex justify-between"><span>− Deductions</span><span>$200</span></div>
            </div>
          </div>
        </Card>

        {/* E — Reports */}
        <Card delay={100}>
          <CardTitle icon={BarChart3}>Answers, not hunches</CardTitle>
          <p className="mb-4 text-[14.5px] leading-relaxed text-ink-soft">
            Headcount, attendance, leave, payroll and performance — filtered by any date range.
          </p>
          <div className="flex h-28 items-end gap-2 rounded-xl border border-line bg-paper p-4">
            {[
              { l: 'Head', v: 100 }, { l: 'Att', v: 82 }, { l: 'Leave', v: 46 },
              { l: 'Pay', v: 91 }, { l: 'Perf', v: 64 },
            ].map((b) => (
              <div key={b.l} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-t bg-ink transition-all"
                  style={{ height: `${b.v}%`, opacity: 0.25 + b.v / 140 }}
                />
                <span className="text-[9px] font-medium text-ink-faint">{b.l}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* F — Announcements (wide) */}
        <Card className="md:col-span-2" delay={150}>
          <div className="flex items-start justify-between gap-4">
            <CardTitle icon={BellRing}>Nobody misses the memo</CardTitle>
            <ArrowUpRight size={18} className="mt-1 shrink-0 text-ink-faint" />
          </div>
          <p className="mb-4 text-[14.5px] leading-relaxed text-ink-soft">
            In-app notifications and targeted announcements — everyone, a whole department, or just your team.
          </p>
          <div className="space-y-2.5">
            {[
              { t: 'Your salary for 12/2026 is now available', m: 'Payroll · just now', tone: 'bg-emerald-50 text-emerald-700' },
              { t: 'Q4 Company All-Hands — Friday3 PM', m: 'Announcement · 2 h ago', tone: 'bg-clay-wash text-clay' },
              { t: 'Your casual leave (3 days) has been approved', m: 'Leave · yesterday', tone: 'bg-indigo-50 text-indigo-600' },
            ].map((n) => (
              <div key={n.t} className="flex items-center gap-3 rounded-lg border border-line bg-paper px-4 py-3">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${n.tone}`}>
                  <CheckCircle2 size={14} />
                </span>
                <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{n.t}</p>
                <span className="hidden shrink-0 text-[11px] text-ink-faint sm:block">{n.m}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  </section>
);

export default Bento;
