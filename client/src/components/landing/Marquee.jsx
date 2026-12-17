import React from 'react';

const ITEMS = [
  'React 18',
  'Node.js',
  'Express',
  'MongoDB',
  'Mongoose',
  'Tailwind CSS',
  'JWT Auth',
  'Vite',
  'REST API',
  'RBAC',
];

const Strip = () => (
  <div className="flex shrink-0 items-center gap-10 pr-10">
    {ITEMS.map((t) => (
      <span
        key={t}
        className="flex items-center gap-10 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.22em] text-ink-faint"
      >
        {t}
        <span className="h-1.5 w-1.5 rounded-full bg-clay/60" />
      </span>
    ))}
  </div>
);

const Marquee = () => (
  <div className="relative mt-16 overflow-hidden border-y border-line bg-cream py-4">
    <div className="flex w-max animate-marquee">
      <Strip />
      <Strip />
    </div>
    {/* Edge fades */}
    <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-cream to-transparent" />
    <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-cream to-transparent" />
  </div>
);

export default Marquee;
