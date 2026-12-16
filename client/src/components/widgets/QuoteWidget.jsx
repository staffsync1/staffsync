import React, { useState, useEffect } from 'react';
import { Quote } from 'lucide-react';
import { fetchQuote } from '../../services/external';

const QuoteWidget = () => {
  const [quote, setQuote] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchQuote()
      .then((q) => { if (!cancelled) setQuote(q); })
      .catch(() => { /* widget stays in loading state briefly */ });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="glass rounded-xl p-5 flex items-start gap-4">
      <div className="h-10 w-10 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
        <Quote size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Daily Quote</p>
        {quote ? (
          <>
            <p className="text-sm text-slate-300 italic leading-relaxed">"{quote.content}"</p>
            <p className="text-xs text-indigo-400 mt-1.5 font-medium">— {quote.author}</p>
          </>
        ) : (
          <p className="text-sm text-slate-500 animate-pulse">Loading inspiration...</p>
        )}
      </div>
    </div>
  );
};

export default QuoteWidget;
