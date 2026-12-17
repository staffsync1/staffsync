import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const statusVariant = { draft: 'secondary', shared: 'info', completed: 'success' };

const Performance = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const fetchReviews = useCallback(async (page = 1) => {
    try {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}&page=${page}&limit=10` : `?page=${page}&limit=10`;
      const res = await api.get(`/performance${qs}`);
      setReviews(res.data.data.reviews);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReviews(1);
  }, [fetchReviews]);

  const advanceStatus = async (review, status) => {
    try {
      await api.put(`/performance/${review._id}`, { status });
      await fetchReviews(pagination.page);
      if (selected?._id === review._id) setSelected(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Performance Reviews</h1>
            <p className="text-sm text-slate-400 mt-1">Evaluate and track employee performance.</p>
          </div>
          <Button onClick={() => navigate('/performance/new')}>+ New Review</Button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card
          footer={
            <div className="flex gap-2">
              {['all', 'draft', 'shared', 'completed'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                    statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          }
        >
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : reviews.length === 0 ? (
            <EmptyState
              title="No reviews found"
              description="Create your first performance review to start evaluating your team."
              actionText="New Review"
              onAction={() => navigate('/performance/new')}
            />
          ) : (
            <>
              <Table
                headers={['Employee', 'Period', 'Score', 'Reviewer', 'Status', '']}
                data={reviews}
                emptyMessage="No reviews"
                renderRow={(r) => (
                  <tr key={r._id} className="hover:bg-slate-800/30 cursor-pointer" onClick={() => setSelected(r)}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-200">{r.employee?.user?.name}</p>
                      <p className="text-xs text-slate-500">{r.employee?.designation || r.employee?.employeeId}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{r.period}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-amber-400">
                        {Number(r.overallScore).toFixed(1)}<span className="text-slate-500 text-xs">/5</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{r.reviewer?.name}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[r.status]}>{r.status}</Badge></td>
                    <td className="px-6 py-4 text-right text-xs text-indigo-400 font-medium">View</td>
                  </tr>
                )}
              />
              <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchReviews} />
            </>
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
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold text-right mb-1">Employee</p>
                <p className="text-sm font-semibold text-slate-200">{selected.employee?.user?.name}</p>
                <p className="text-xs text-slate-500">{selected.employee?.employeeId}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {Object.entries(selected.ratings || {}).map(([key, val]) => (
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
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Comments</p>
                <p className="text-sm text-slate-300 italic">"{selected.comments}"</p>
              </div>
            )}

            {selected.status === 'draft' && (
              <div className="border-t border-slate-800 pt-4 flex gap-3">
                <Button variant="success" size="sm" onClick={() => advanceStatus(selected, 'shared')}>
                  Share with Employee
                </Button>
                <Button variant="outline" size="sm" onClick={() => advanceStatus(selected, 'completed')}>
                  Mark Completed
                </Button>
              </div>
            )}
            {selected.status === 'shared' && (
              <div className="border-t border-slate-800 pt-4">
                <Button variant="success" size="sm" onClick={() => advanceStatus(selected, 'completed')}>
                  Mark Completed
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default Performance;
