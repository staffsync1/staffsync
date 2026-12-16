import React, { useState, useEffect } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { fetchRates, convertCurrency } from '../../services/external';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

const CurrencyWidget = () => {
  const [rates, setRates] = useState(null);
  const [error, setError] = useState(false);
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');

  useEffect(() => {
    let cancelled = false;
    fetchRates()
      .then((r) => { if (!cancelled) setRates(r); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);

  if (error) return null;

  const result = rates ? convertCurrency(Number(amount) || 0, from, to, rates) : null;

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <ArrowLeftRight size={17} />
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Currency Converter</p>
      </div>

      {!rates ? (
        <p className="text-sm text-slate-500 animate-pulse">Loading exchange rates...</p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none w-24"
            />
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-slate-800/50 border border-slate-800 rounded-lg px-3 py-2 text-sm text-emerald-400 font-bold">
              {result !== null ? result.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—'}
            </div>
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <p className="text-[10px] text-slate-600">
            1 {from} = {rates[from] && rates[to] ? (rates[to] / rates[from]).toFixed(4) : '—'} {to}
          </p>
        </div>
      )}
    </div>
  );
};

export default CurrencyWidget;
