import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Check, Sparkles } from 'lucide-react';

const DEMO = 'admin@staffsync.com / admin123';

const Hero = () => {
  const frameRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [copied, setCopied] = useState(false);

  const onMove = (e) => {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 5, y: px * 6 });
  };

  const copyDemo = async () => {
    try {
      await navigator.clipboard.writeText(DEMO);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section id="top" className="relative grain overflow-hidden pt-28 sm:pt-32">
      {/* Soft ambient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-clay-wash blur-[110px] opacity-70" />
      <div className="pointer-events-none absolute right-[-160px] top-52 h-72 w-72 rounded-full bg-indigo-100/70 blur-[90px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 text-center sm:px-6">
        {/* Eyebrow */}
        <div className="reveal inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-clay backdrop-blur">
          <Sparkles size={12} /> Human Resource Management
          <span className="text-line">·</span>
          <span className="text-ink-faint">MERN Stack</span>
        </div>

        {/* Headline */}
        <h1
          className="reveal mx-auto mt-7 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.2rem)] font-normal leading-[1.02] tracking-tight text-ink"
          style={{ transitionDelay: '80ms' }}
        >
          From first day to payday,{' '}
          <span className="whitespace-nowrap">HR that feels </span>
          <em className="italic text-clay">human</em>.
        </h1>

        {/* Subcopy */}
        <p
          className="reveal mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-ink-soft"
          style={{ transitionDelay: '160ms' }}
        >
          Attendance, leave, payroll, performance and announcements — one calm,
          role-based workspace for Admins, HR, Managers and everyone in between.
        </p>

        {/* CTAs */}
        <div
          className="reveal mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          style={{ transitionDelay: '240ms' }}
        >
          <Link
            to="/login"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[15px] font-semibold text-paper shadow-[0_16px_32px_-16px_rgba(37,39,34,0.6)] transition-all hover:bg-clay hover:shadow-[0_16px_32px_-16px_rgba(180,111,77,0.7)]"
          >
            Open the live demo
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-7 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:border-ink hover:bg-white"
          >
            Create an account
          </Link>
        </div>

        {/* Demo credentials chip */}
        <button
          onClick={copyDemo}
          className="reveal group mx-auto mt-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-dashed border-clay/50 bg-white/60 px-4 py-2 text-[12.5px] text-ink-soft transition-colors hover:border-clay hover:bg-white"
          style={{ transitionDelay: '300ms' }}
          title="Copy demo credentials"
        >
          <span className="font-semibold uppercase tracking-wider text-[10px] text-clay">Try it now</span>
          <span className="truncate font-mono text-[12px] text-ink">{DEMO}</span>
          {copied ? (
            <Check size={13} className="text-emerald-600" />
          ) : (
            <Copy size={13} className="text-ink-faint group-hover:text-clay" />
          )}
        </button>

        {/* Honest stats row */}
        <div
          className="reveal mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink-faint"
          style={{ transitionDelay: '360ms' }}
        >
          <span>4 access roles</span>
          <span className="text-line">|</span>
          <span>13 modules</span>
          <span className="text-line">|</span>
          <span>38 REST endpoints</span>
          <span className="text-line">|</span>
          <span>3 live external APIs</span>
        </div>

        {/* Product screenshot in browser frame */}
        <div
          ref={frameRef}
          onMouseMove={onMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          className="reveal relative mx-auto mt-14 max-w-5xl"
          style={{ transitionDelay: '420ms' }}
        >
          <div
            className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_50px_100px_-40px_rgba(37,39,34,0.45)] transition-transform duration-200 ease-out"
            style={{
              transform: `perspective(1400px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            {/* Browser chrome */}
            <div className="flex h-10 items-center gap-2 border-b border-line bg-cream px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-clay-light" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="ml-3 rounded-md bg-white px-3 py-0.5 text-[11px] text-ink-faint">
                staffsync.app/dashboard
              </span>
            </div>
            <img
              src="/img/dashboard-admin.jpg"
              alt="StaffSync admin dashboard showing employees, attendance and payroll"
              className="block w-full"
              width={1152}
              height={958}
            />
          </div>

          {/* Floating micro-cards */}
          <div className="absolute -left-3 top-1/3 hidden animate-pulse rounded-lg border border-line bg-white px-3.5 py-2.5 text-left shadow-lg sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Check-in</p>
            <p className="text-[13px] font-semibold text-ink">09:14 · On time ✓</p>
          </div>
          <div className="absolute -right-3 bottom-16 hidden rounded-lg border border-line bg-white px-3.5 py-2.5 text-left shadow-lg sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Leave request</p>
            <p className="text-[13px] font-semibold text-emerald-700">Approved · 3 days</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
