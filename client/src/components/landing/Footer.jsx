import React from 'react';
import { Link } from 'react-router-dom';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Modules', href: '#modules' },
      { label: 'Who it’s for', href: '#roles' },
      { label: 'Live demo', href: '#demo' },
    ],
  },
  {
    title: 'App',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'API health', href: '/api/health' },
    ],
  },
  {
    title: 'Stack',
    links: [
      { label: 'React', href: 'https://react.dev' },
      { label: 'Express', href: 'https://expressjs.com' },
      { label: 'MongoDB', href: 'https://www.mongodb.com' },
      { label: 'Node.js', href: 'https://nodejs.org' },
    ],
  },
];

const Footer = () => (
  <footer className="border-t border-line bg-cream">
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        {/* Brand */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-display text-lg leading-none text-paper">
              S
            </span>
            <span className="font-display text-[21px] tracking-tight text-ink">StaffSync</span>
          </div>
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-ink-soft">
            A role-based human resource management system — attendance, leave,
            payroll, performance and communications in one workspace.
          </p>
          <p className="mt-4 text-[12.5px] text-ink-faint">
            Built with MongoDB · Express · React · Node
          </p>
        </div>

        {/* Link columns */}
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
              {col.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => {
                const inner = (
                  <span className="text-[14px] text-ink-soft transition-colors hover:text-clay">
                    {l.label}
                  </span>
                );
                return (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to}>{inner}</Link>
                    ) : (
                      <a href={l.href} target={l.href.startsWith('#') || l.href.startsWith('/') ? undefined : '_blank'} rel="noreferrer">
                        {inner}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 sm:flex-row">
        <p className="text-[12.5px] text-ink-faint">© 2026 StaffSync. All rights reserved.</p>
        <p className="text-[12.5px] text-ink-faint">
          Photography: Unsplash · Video: Pexels
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
