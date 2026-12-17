import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Check } from 'lucide-react';

const ACCOUNTS = [
  { role: 'Admin', cred: 'admin@staffsync.com / admin123' },
  { role: 'Employee', cred: 'emp1@staffsync.com / employee123' },
];

const CTAFinal = () => {
  const [copied, setCopied] = useState(null);

  const copy = async (cred, role) => {
    try {
      await navigator.clipboard.writeText(cred);
      setCopied(role);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section id="demo" className="relative scroll-mt-20 overflow-hidden bg-paper py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[700px] -translate-x-1/2 rounded-full bg-clay-wash blur-[100px] opacity-60" />

      <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-6">
        <p className="reveal text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">Live demo</p>
        <h2
          className="reveal mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.03] tracking-tight text-ink"
          style={{ transitionDelay: '80ms' }}
        >
          See it live in ten seconds.
        </h2>
        <p
          className="reveal mx-auto mt-5 max-w-xl text-[16.5px] leading-relaxed text-ink-soft"
          style={{ transitionDelay: '160ms' }}
        >
          No setup, no card, no install. The database ships pre-seeded with
          employees, attendance, leave, payroll and reviews — ready to click through.
        </p>

        {/* Credential cards */}
        <div className="reveal mx-auto mt-9 grid max-w-lg gap-3 sm:grid-cols-2" style={{ transitionDelay: '240ms' }}>
          {ACCOUNTS.map((a) => (
            <button
              key={a.role}
              onClick={() => copy(a.cred, a.role)}
              className="group rounded-xl border border-line bg-white p-4 text-left transition-all hover:border-clay hover:shadow-[0_20px_40px_-28px_rgba(37,39,34,0.5)]"
              title="Copy credentials"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-clay">{a.role}</span>
                {copied === a.role ? (
                  <Check size={14} className="text-emerald-600" />
                ) : (
                  <Copy size={14} className="text-ink-faint group-hover:text-clay" />
                )}
              </div>
              <p className="mt-1.5 break-all font-mono text-[12.5px] leading-relaxed text-ink">{a.cred}</p>
            </button>
          ))}
        </div>

        <div
          className="reveal mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          style={{ transitionDelay: '320ms' }}
        >
          <Link
            to="/login"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-[15px] font-semibold text-paper shadow-[0_18px_36px_-18px_rgba(37,39,34,0.65)] transition-all hover:bg-clay"
          >
            Open the demo
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-8 py-4 text-[15px] font-semibold text-ink transition-colors hover:border-ink hover:bg-white"
          >
            Create your own account
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTAFinal;
