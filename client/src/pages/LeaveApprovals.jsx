import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const LeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [action, setAction] = useState(null); // { leave, type: 'approve'|'reject' }
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter === 'pending' ? '/leaves/pending' : `/leaves?status=${statusFilter}`;
      const res = await api.get(qs);
      setLeaves(res.data.data.leaves);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const submitAction = async () => {
    if (action.type === 'reject' && !comment.trim()) {
      setError('A comment is required when rejecting');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.put(`/leaves/${action.leave._id}/${action.type}`, { comment });
      setAction(null);
      setComment('');
      await fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Leave Approvals</h1>
            <p className="text-sm text-slate-400 mt-1">Review and process leave requests.</p>
          </div>
          <div className="flex gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  statusFilter === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {error && !action && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card>
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : leaves.length === 0 ? (
            <EmptyState
              title={statusFilter === 'pending' ? 'No pending requests' : 'No leave requests found'}
              description={statusFilter === 'pending' ? 'All caught up — no leave requests need your attention.' : 'Try a different status filter.'}
            />
          ) : (
            <Table
              headers={['Employee', 'Type', 'Dates', 'Days', 'Reason', 'Status', 'Actions']}
              data={leaves}
              emptyMessage="No requests"
              renderRow={(l) => (
                <tr key={l._id} className="hover:bg-slate-800/30">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-200">{l.employee?.user?.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{l.employee?.employeeId}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300 capitalize">{l.type}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    {fmtDate(l.fromDate)} → {fmtDate(l.toDate)}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-200">{l.days}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 max-w-[180px] truncate" title={l.reason}>{l.reason}</td>
                  <td className="px-6 py-4">
                    <Badge variant={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : l.status === 'pending' ? 'warning' : 'secondary'}>
                      {l.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    {l.status === 'pending' ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => { setAction({ leave: l, type: 'approve' }); setComment(''); }}
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-md transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => { setAction({ leave: l, type: 'reject' }); setComment(''); }}
                          className="px-2.5 py-1 text-xs font-semibold bg-red-600 hover:bg-red-500 text-white rounded-md transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">
                        by {l.reviewedBy?.name || '—'}
                      </span>
                    )}
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      <Modal
        isOpen={!!action}
        onClose={() => setAction(null)}
        title={action?.type === 'approve' ? 'Approve Leave Request' : 'Reject Leave Request'}
        footer={
          <>
            <Button variant="outline" onClick={() => setAction(null)}>Cancel</Button>
            <Button
              variant={action?.type === 'approve' ? 'success' : 'danger'}
              onClick={submitAction}
              disabled={submitting}
            >
              {submitting ? 'Processing...' : action?.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </>
        }
      >
        {action && (
          <div className="space-y-4">
            <div className="glass rounded-lg p-4 text-sm space-y-1.5">
              <p className="text-slate-200 font-semibold">{action.leave.employee?.user?.name} ({action.leave.employee?.employeeId})</p>
              <p className="text-slate-400 capitalize">{action.leave.type} leave — {action.leave.days} day(s)</p>
              <p className="text-slate-400">{fmtDate(action.leave.fromDate)} → {fmtDate(action.leave.toDate)}</p>
              <p className="text-slate-300 italic">"{action.leave.reason}"</p>
            </div>
            <Textarea
              label={action.type === 'reject' ? 'Reason for rejection (required)' : 'Comment (optional)'}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder={action.type === 'reject' ? 'Explain why this request is being rejected...' : 'Add an optional note...'}
            />
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">{error}</div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default LeaveApprovals;
