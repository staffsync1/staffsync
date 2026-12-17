import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const statusVariant = { draft: 'secondary', shared: 'info', completed: 'success' };

const Stars = ({ value }) => (
  <span className="text-amber-400 text-sm tracking-tight">
    {'★'.repeat(Math.round(value))}{'☆'.repeat(5 - Math.round(value))}
    <span className="text-slate-400 text-xs ml-1.5">{Number(value).toFixed(1)}</span>
  </span>
);

const MyPerformance = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/performance/me');
        setReviews(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load reviews');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const ratingRows = selected
    ? Object.entries(selected.ratings || {}).map(([key, val]) => ({ key, val }))
    : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">My Performance</h1>
          <p className="text-sm text-slate-400 mt-1">Your performance reviews and evaluations.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card title="Review History">
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description="Performance reviews shared by your manager will appear here."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((r) => (
                <button
                  key={r._id}
                  onClick={() => setSelected(r)}
                  className="text-left glass rounded-xl p-5 hover:border-indigo-500/40 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-slate-200">{r.period}</span>
                    <Badge variant={statusVariant[r.status]}>{r.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <Stars value={r.overallScore} />
                    <span className="text-xs text-slate-500">by {r.reviewer?.name || 'HR'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Review — ${selected?.period || ''}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Overall Score</p>
                <p className="text-3xl font-extrabold text-slate-100 mt-1">
                  {Number(selected.overallScore).toFixed(1)}<span className="text-base text-slate-500">/5</span>
                </p>
              </div>
              <Stars value={selected.overallScore} />
            </div>

            <div className="space-y-2.5">
              {ratingRows.map(({ key, val }) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-sm text-slate-400 w-28 capitalize">{key}</span>
                  <div className="flex-1 bg-slate-800 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${(val / 5) * 100}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-300 w-6 text-right">{val}</span>
                </div>
              ))}
            </div>

            {selected.strengths && (
              <div className="border-t border-slate-800 pt-4">
                <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Strengths</p>
                <p className="text-sm text-slate-300">{selected.strengths}</p>
              </div>
            )}
            {selected.improvements && (
              <div>
                <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">Areas for Improvement</p>
                <p className="text-sm text-slate-300">{selected.improvements}</p>
              </div>
            )}
            {selected.comments && (
              <div className="border-t border-slate-800 pt-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Reviewer Comments</p>
                <p className="text-sm text-slate-300 italic">"{selected.comments}"</p>
              </div>
            )}
            <p className="text-xs text-slate-500">Reviewed by {selected.reviewer?.name} ({selected.reviewer?.role})</p>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default MyPerformance;
