import React, { useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Loader from '../components/Loader';
import api from '../services/api';

const REPORT_TYPES = [
  { key: 'headcount', label: 'Headcount by Department', desc: 'Active employees grouped by department and status' },
  { key: 'attendance', label: 'Attendance Summary', desc: 'Attendance status distribution with average hours' },
  { key: 'leave', label: 'Leave Report', desc: 'Leave requests grouped by type and status' },
  { key: 'payroll', label: 'Payroll Summary', desc: 'Monthly gross, deductions and net pay totals' },
  { key: 'performance', label: 'Performance Distribution', desc: 'Score distribution and category averages' }
];

const COLORS = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-sky-500', 'bg-violet-500', 'bg-teal-500'];

const Reports = () => {
  const [type, setType] = useState('headcount');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = useCallback(async () => {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await api.get(`/stats/reports/${type}?${params.toString()}`);
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  }, [type, from, to]);

  // ---------- Render helpers ----------
  const renderHeadcount = () => {
    const byDept = {};
    (data || []).forEach((row) => {
      const dept = row._id.department || 'Unassigned';
      byDept[dept] = byDept[dept] || { total: 0, statuses: {} };
      byDept[dept].total += row.count;
      byDept[dept].statuses[row._id.status] = row.count;
    });
    const max = Math.max(1, ...Object.values(byDept).map((d) => d.total));

    return (
      <div className="space-y-4">
        {Object.entries(byDept).map(([dept, info], i) => (
          <div key={dept}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-300 font-medium">{dept}</span>
              <span className="text-slate-400">{info.total} employee(s)</span>
            </div>
            <div className="flex h-6 w-full bg-slate-800 rounded-md overflow-hidden">
              {Object.entries(info.statuses).map(([status, count], j) => (
                <div
                  key={status}
                  className={`${COLORS[(i + j) % COLORS.length]} h-full flex items-center justify-center text-[10px] font-bold text-white`}
                  style={{ width: `${(count / max) * 100}%` }}
                  title={`${status}: ${count}`}
                >
                  {count > 1 ? count : ''}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderSimpleBars = (rows, labelKey, valueKey, suffix = '') => {
    const max = Math.max(1, ...rows.map((r) => Number(r[valueKey]) || 0));
    return (
      <div className="space-y-4">
        {rows.map((r, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-300 font-medium capitalize">{String(r[labelKey])}</span>
              <span className="text-slate-400">{Number(r[valueKey]).toLocaleString(undefined, { maximumFractionDigits: 1 })}{suffix}</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3">
              <div
                className={`${COLORS[i % COLORS.length]} h-3 rounded-full transition-all`}
                style={{ width: `${((Number(r[valueKey]) || 0) / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTable = (headers, rows) => (
    <div className="overflow-x-auto rounded-lg border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900/60">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-800/30">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-sm text-slate-300">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderReport = () => {
    if (!data) return null;

    switch (type) {
      case 'headcount':
        return Object.keys(data).length === 0
          ? <p className="text-sm text-slate-500 text-center py-6">No employee data found.</p>
          : renderHeadcount();

      case 'attendance':
        return data.length === 0
          ? <p className="text-sm text-slate-500 text-center py-6">No attendance data found.</p>
          : renderSimpleBars(
              data.map((r) => ({ status: r._id, count: r.count, avgHours: r.avgHours })),
              'status',
              'count',
              ' records'
            );

      case 'leave':
        return data.length === 0
          ? <p className="text-sm text-slate-500 text-center py-6">No leave data found.</p>
          : renderTable(
              ['Leave Type', 'Status', 'Requests', 'Total Days'],
              data.map((r) => [
                <span key="type" className="capitalize">{r._id.type}</span>,
                <span key="status" className="capitalize">{r._id.status}</span>,
                r.count,
                r.days
              ])
            );

      case 'payroll': {
        const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return data.length === 0
          ? <p className="text-sm text-slate-500 text-center py-6">No payroll data found.</p>
          : renderTable(
              ['Period', 'Employees', 'Gross', 'Deductions', 'Net Pay'],
              data.map((r) => [
                `${MONTHS[r._id.month - 1]} ${r._id.year}`,
                r.employees,
                `$${r.totalGross.toLocaleString()}`,
                `$${r.totalDeductions.toLocaleString()}`,
                <span key="net" className="font-bold text-emerald-400">${r.totalNet.toLocaleString()}</span>
              ])
            );
      }

      case 'performance': {
        if (!data.scoreDistribution?.length && !data.categoryAverages) {
          return <p className="text-sm text-slate-500 text-center py-6">No performance data found.</p>;
        }
        const dist = data.scoreDistribution.map((r) => ({ score: `${r._id} ★`, count: r.count }));
        const avg = data.categoryAverages;
        return (
          <div className="space-y-8">
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Score Distribution</h4>
              {renderSimpleBars(dist, 'score', 'count', ' reviews')}
            </div>
            {avg && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Category Averages</h4>
                {renderSimpleBars(
                  ['goals', 'communication', 'teamwork', 'punctuality', 'productivity'].map((k) => ({
                    category: k,
                    value: Number(avg[k] || 0).toFixed(2)
                  })),
                  'category',
                  'value',
                  ' / 5'
                )}
              </div>
            )}
          </div>
        );
      }
      default:
        return null;
    }
  };

  const selectedReport = REPORT_TYPES.find((r) => r.key === type);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Generate organizational reports for analysis.</p>
        </div>

        {/* Report type selector */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {REPORT_TYPES.map((r) => (
            <button
              key={r.key}
              onClick={() => { setType(r.key); setData(null); }}
              className={`text-left glass rounded-xl p-4 transition-all ${
                type === r.key ? 'border-indigo-500/60 bg-indigo-500/5' : 'hover:border-slate-600'
              }`}
            >
              <p className={`text-sm font-bold ${type === r.key ? 'text-indigo-400' : 'text-slate-200'}`}>{r.label}</p>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{r.desc}</p>
            </button>
          ))}
        </div>

        {/* Filters + generate */}
        <Card>
          <div className="flex flex-col md:flex-row gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">From</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">To</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
            </div>
            <Button onClick={generate} disabled={loading}>
              {loading ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </Card>

        {/* Results */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {loading && (
          <div className="flex justify-center py-10"><Loader /></div>
        )}

        {!loading && data && (
          <Card title={selectedReport?.label} subtitle={selectedReport?.desc}>
            {renderReport()}
            <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => window.print()}>Print Report</Button>
            </div>
          </Card>
        )}

        {!loading && !data && !error && (
          <p className="text-sm text-slate-500 text-center py-6">
            Select a report type and click "Generate Report" to view results.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Reports;
