import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Input from '../components/Input';
import Select from '../components/Select';
import Loader from '../components/Loader';
import api from '../services/api';

const statusVariant = {
  present: 'success', late: 'warning', absent: 'danger', 'half-day': 'info', leave: 'secondary'
};

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '—');

const AttendanceTeam = () => {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const fetchRecords = useCallback(async (page = 1) => {
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);

      const res = await api.get(`/attendance?${params.toString()}`);
      setRecords(res.data.data.records);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, fromDate, toDate]);

  useEffect(() => {
    fetchRecords(1);
  }, [fetchRecords]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Team Attendance</h1>
          <p className="text-sm text-slate-400 mt-1">Monitor check-ins and attendance across the organization.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full md:w-44" />
            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full md:w-44" />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'present', label: 'Present' },
                { value: 'late', label: 'Late' },
                { value: 'absent', label: 'Absent' },
                { value: 'leave', label: 'On Leave' }
              ]}
              className="w-full md:w-44"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <>
              <Table
                headers={['Employee', 'Date', 'Check-In', 'Check-Out', 'Hours', 'Status']}
                data={records}
                emptyMessage="No attendance records found"
                renderRow={(r) => (
                  <tr key={r._id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-200">{r.employee?.user?.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-500 font-mono">{r.employee?.employeeId}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{fmtDate(r.date)}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{fmtTime(r.checkIn)}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{fmtTime(r.checkOut)}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{r.hoursWorked ? `${r.hoursWorked}h` : '—'}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[r.status]}>{r.status}</Badge></td>
                  </tr>
                )}
              />
              <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchRecords} />
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AttendanceTeam;
