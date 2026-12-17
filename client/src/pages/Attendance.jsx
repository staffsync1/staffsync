import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import api from '../services/api';

const statusVariant = {
  present: 'success',
  late: 'warning',
  absent: 'danger',
  'half-day': 'info',
  leave: 'secondary'
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

const formatTime = (d) =>
  d ? new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '—';

const Attendance = () => {
  const [today, setToday] = useState(null);
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchToday = useCallback(async () => {
    try {
      const res = await api.get('/attendance/today');
      setToday(res.data.data.record);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load today\'s attendance');
    }
  }, []);

  const fetchHistory = useCallback(async (page = 1) => {
    try {
      const res = await api.get(`/attendance/me?page=${page}&limit=10`);
      setRecords(res.data.data.records);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchToday();
    fetchHistory();
  }, [fetchToday, fetchHistory]);

  const handleAction = async (action) => {
    setActionLoading(true);
    setError('');
    try {
      await api.post(`/attendance/${action}`);
      await fetchToday();
      await fetchHistory(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const isCheckedIn = today?.checkIn && !today?.checkOut;
  const isCheckedOut = today?.checkOut;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">My Attendance</h1>
          <p className="text-sm text-slate-400 mt-1">Track your daily check-in and check-out times.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Today's status card */}
        <Card title="Today" subtitle={new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}>
          {loading ? (
            <div className="flex justify-center py-6"><Loader /></div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
                  {today?.status ? (
                    <Badge variant={statusVariant[today.status] || 'info'}>{today.status}</Badge>
                  ) : (
                    <Badge variant="secondary">Not recorded</Badge>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Check-In</p>
                  <p className="text-sm font-semibold text-slate-200">{formatTime(today?.checkIn)}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Check-Out</p>
                  <p className="text-sm font-semibold text-slate-200">{formatTime(today?.checkOut)}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Hours</p>
                  <p className="text-sm font-semibold text-slate-200">{today?.hoursWorked ? `${today.hoursWorked}h` : '—'}</p>
                </div>
              </div>

              <div className="flex gap-3">
                {!today?.checkIn && (
                  <Button onClick={() => handleAction('check-in')} disabled={actionLoading} className="flex items-center gap-2">
                    {actionLoading ? 'Processing...' : 'Check In'}
                  </Button>
                )}
                {isCheckedIn && (
                  <Button variant="danger" onClick={() => handleAction('check-out')} disabled={actionLoading} className="flex items-center gap-2">
                    {actionLoading ? 'Processing...' : 'Check Out'}
                  </Button>
                )}
                {isCheckedOut && (
                  <span className="self-center text-sm text-emerald-400 font-medium">✓ Day completed</span>
                )}
              </div>
            </div>
          )}
        </Card>

        {/* History */}
        <Card title="History" subtitle="Your recent attendance records">
          <Table
            headers={['Date', 'Check-In', 'Check-Out', 'Hours', 'Status']}
            data={records}
            emptyMessage="No attendance records yet"
            renderRow={(r) => (
              <tr key={r._id} className="hover:bg-slate-800/30">
                <td className="px-6 py-4 text-sm text-slate-300">{formatDate(r.date)}</td>
                <td className="px-6 py-4 text-sm text-slate-300">{formatTime(r.checkIn)}</td>
                <td className="px-6 py-4 text-sm text-slate-300">{formatTime(r.checkOut)}</td>
                <td className="px-6 py-4 text-sm text-slate-300">{r.hoursWorked ? `${r.hoursWorked}h` : '—'}</td>
                <td className="px-6 py-4">
                  <Badge variant={statusVariant[r.status] || 'info'}>{r.status}</Badge>
                </td>
              </tr>
            )}
          />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            onPageChange={fetchHistory}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Attendance;
