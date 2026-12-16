import React, { useState, useEffect } from 'react';
import { CalendarDays } from 'lucide-react';
import { fetchHolidays } from '../../services/external';

const HolidaysWidget = () => {
  const [holidays, setHolidays] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchHolidays()
      .then((h) => { if (!cancelled) setHolidays(h); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);

  if (error) return null;

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-9 w-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <CalendarDays size={17} />
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Upcoming Holidays (US)</p>
      </div>
      {holidays === null ? (
        <p className="text-sm text-slate-500 animate-pulse">Loading holidays...</p>
      ) : holidays.length === 0 ? (
        <p className="text-sm text-slate-500">No upcoming holidays this year.</p>
      ) : (
        <ul className="space-y-2">
          {holidays.map((h) => (
            <li key={h.date} className="flex items-center justify-between text-sm">
              <span className="text-slate-300">{h.localName}</span>
              <span className="text-xs text-slate-500 font-mono">
                {new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default HolidaysWidget;
