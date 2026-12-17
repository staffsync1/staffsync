import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { label: 'Product', href: '#features' },
  { label: 'Modules', href: '#modules' },
  { label: 'Who it’s for', href: '#roles' },
  { label: 'Demo', href: '#demo' },
];

const Nav = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-paper/85 backdrop-blur-md border-b border-line'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
        {/* Wordmark */}
        <a href="#top" className="group flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-display text-lg leading-none text-paper transition-colors group-hover:bg-clay">
            S
          </span>
          <span className="font-display text-[21px] tracking-tight text-ink">StaffSync</span>
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-[13.5px] font-medium text-ink-soft transition-colors hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* CTAs */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-paper transition-colors hover:bg-clay"
            >
              Dashboard <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13.5px] font-semibold text-ink transition-colors hover:text-clay"
              >
                Sign in
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-paper transition-colors hover:bg-clay"
              >
                Open demo <ArrowRight size={14} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-line bg-paper/95 backdrop-blur-md md:hidden">
          <div className="space-y-1 px-5 py-4">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-cream hover:text-ink"
              >
                {l.label}
              </a>
            ))}
            <div className="flex gap-2 pt-3">
              <Link
                to="/login"
                className="flex-1 rounded-full border border-ink px-4 py-2.5 text-center text-sm font-semibold text-ink"
              >
                Sign in
              </Link>
              <Link
                to={user ? '/dashboard' : '/login'}
                className="flex-1 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-paper"
              >
                {user ? 'Dashboard' : 'Open demo'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Nav;
