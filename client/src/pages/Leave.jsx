import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import api from '../services/api';

const statusVariant = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  cancelled: 'secondary'
};

const LEAVE_TYPES = [
  { value: 'casual', label: 'Casual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'annual', label: 'Annual Leave' },
  { value: 'unpaid', label: 'Unpaid Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' }
];

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const Leave = () => {
  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApply, setShowApply] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState({ type: '', fromDate: '', toDate: '', reason: '' });

  const fetchLeaves = useCallback(async () => {
    try {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const res = await api.get(`/leaves/me${qs}`);
      setLeaves(res.data.data.leaves);
      setBalances(res.data.data.balances || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const calcDays = () => {
    if (!form.fromDate || !form.toDate) return 0;
    const from = new Date(form.fromDate);
    const to = new Date(form.toDate);
    if (to < from) return 0;
    return Math.round((to - from) / 86400000) + 1;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.type || !form.fromDate || !form.toDate || !form.reason) {
      setError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/leaves', form);
      setShowApply(false);
      setForm({ type: '', fromDate: '', toDate: '', reason: '' });
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply for leave');
    } finally {
      setSubmitting(false);
    }
  };

  const cancelLeave = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await api.put(`/leaves/${id}/cancel`);
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">My Leave</h1>
            <p className="text-sm text-slate-400 mt-1">Apply for leave and track your requests.</p>
          </div>
          <Button onClick={() => setShowApply(true)}>+ Apply for Leave</Button>
        </div>

        {error && !showApply && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Balances */}
        {balances.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {balances.map((b) => (
              <div key={b.type} className="glass rounded-lg p-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{b.type}</p>
                <p className="text-xl font-extrabold text-slate-100 mt-1">
                  {b.remaining}
                  <span className="text-xs font-medium text-slate-500"> / {b.entitled}d</span>
                </p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-indigo-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (b.used / b.entitled) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <Card
          title="Leave Requests"
          footer={
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="Filter by status"
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
                { value: 'cancelled', label: 'Cancelled' }
              ]}
              className="max-w-xs"
            />
          }
        >
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <Table
              headers={['Type', 'From', 'To', 'Days', 'Reason', 'Status', '']}
              data={leaves}
              emptyMessage="No leave requests yet"
              renderRow={(l) => (
                <tr key={l._id} className="hover:bg-slate-800/30">
                  <td className="px-6 py-4 text-sm font-medium text-slate-200 capitalize">{l.type}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{fmtDate(l.fromDate)}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{fmtDate(l.toDate)}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{l.days}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 max-w-[200px] truncate" title={l.reason}>{l.reason}</td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <Badge variant={statusVariant[l.status]}>{l.status}</Badge>
                      {l.reviewComment && l.status !== 'pending' && (
                        <p className="text-[11px] text-slate-500 max-w-[160px] truncate" title={l.reviewComment}>
                          "{l.reviewComment}"
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {l.status === 'pending' && (
                      <button
                        onClick={() => cancelLeave(l._id)}
                        className="text-xs text-red-400 hover:text-red-300 font-medium"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      {/* Apply modal */}
      <Modal
        isOpen={showApply}
        onClose={() => setShowApply(false)}
        title="Apply for Leave"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowApply(false)}>Cancel</Button>
            <Button onClick={submit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={submit}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <Select
            label="Leave Type"
            name="type"
            value={form.type}
            onChange={handleChange}
            options={LEAVE_TYPES}
            required
            placeholder="Choose leave type"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="From" type="date" name="fromDate" value={form.fromDate} onChange={handleChange} required />
            <Input label="To" type="date" name="toDate" value={form.toDate} onChange={handleChange} required />
          </div>
          {calcDays() > 0 && (
            <p className="text-xs text-indigo-400 font-medium">Duration: {calcDays()} day(s)</p>
          )}
          <Textarea
            label="Reason"
            name="reason"
            value={form.reason}
            onChange={handleChange}
            placeholder="Briefly explain why you need this leave..."
            rows={3}
            required
          />
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default Leave;
