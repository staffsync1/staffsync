import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Loader from '../components/Loader';
import api from '../services/api';

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const statusVariant = { draft: 'secondary', processed: 'info', paid: 'success' };

const Payroll = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Generate modal
  const [showGenerate, setShowGenerate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    employee: '', month: '', year: new Date().getFullYear(),
    baseSalary: '', allowances: '', deductions: ''
  });

  const fetchRecords = useCallback(async (page = 1) => {
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (monthFilter) params.set('month', monthFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const [payrollRes, summaryRes] = await Promise.all([
        api.get(`/payroll?${params.toString()}`),
        api.get('/payroll/summary')
      ]);
      setRecords(payrollRes.data.data.records);
      setPagination(payrollRes.data.data.pagination);
      setSummary(summaryRes.data.data.current);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payroll');
    } finally {
      setLoading(false);
    }
  }, [monthFilter, statusFilter]);

  useEffect(() => {
    fetchRecords(1);
  }, [fetchRecords]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/employees?limit=100');
        setEmployees(res.data.data.employees);
      } catch { /* optional */ }
    })();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const generate = async (e) => {
    e.preventDefault();
    if (!form.employee || !form.month || !form.year) {
      setError('Employee, month and year are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        employee: form.employee,
        month: Number(form.month),
        year: Number(form.year),
        baseSalary: form.baseSalary ? Number(form.baseSalary) : undefined,
        allowances: form.allowances
          ? [{ type: 'Allowance', amount: Number(form.allowances) }]
          : [],
        deductions: form.deductions
          ? [{ type: 'Deduction', amount: Number(form.deductions) }]
          : []
      };
      await api.post('/payroll', payload);
      setShowGenerate(false);
      setForm({ employee: '', month: '', year: new Date().getFullYear(), baseSalary: '', allowances: '', deductions: '' });
      await fetchRecords(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setSaving(false);
    }
  };

  const advanceStatus = async (record, nextStatus) => {
    try {
      await api.put(`/payroll/${record._id}/status`, { status: nextStatus });
      await fetchRecords(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const money = (n) => `USD ${Number(n || 0).toLocaleString()}`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Payroll</h1>
            <p className="text-sm text-slate-400 mt-1">Generate and manage employee salary records.</p>
          </div>
          <Button onClick={() => setShowGenerate(true)}>+ Generate Payroll</Button>
        </div>

        {error && !showGenerate && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {/* Summary tiles */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Records</p>
              <p className="text-2xl font-extrabold text-slate-100 mt-1">{summary.totalRecords}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Gross</p>
              <p className="text-2xl font-extrabold text-slate-100 mt-1">{money(summary.totalGross)}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Deductions</p>
              <p className="text-2xl font-extrabold text-red-400 mt-1">{money(summary.totalDeductions)}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Net Pay</p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{money(summary.totalNet)}</p>
            </div>
          </div>
        )}

        <Card>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <Select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              options={MONTHS.slice(1).map((m, i) => ({ value: String(i + 1), label: m }))}
              placeholder="All months"
              className="w-full md:w-44"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'draft', label: 'Draft' },
                { value: 'processed', label: 'Processed' },
                { value: 'paid', label: 'Paid' }
              ]}
              className="w-full md:w-44"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <>
              <Table
                headers={['Employee', 'Period', 'Gross', 'Deductions', 'Net Pay', 'Status', 'Action']}
                data={records}
                emptyMessage="No payroll records — generate one to get started"
                renderRow={(r) => (
                  <tr key={r._id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-200">{r.employee?.user?.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{r.employee?.employeeId}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{MONTHS[r.month]} {r.year}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{money(r.grossPay)}</td>
                    <td className="px-6 py-4 text-sm text-red-400">-{money(r.totalDeductions)}</td>
                    <td className="px-6 py-4 text-sm font-bold text-emerald-400">{money(r.netPay)}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[r.status]}>{r.status}</Badge></td>
                    <td className="px-6 py-4">
                      {r.status === 'draft' && (
                        <button onClick={() => advanceStatus(r, 'processed')} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                          Process
                        </button>
                      )}
                      {r.status === 'processed' && (
                        <button onClick={() => advanceStatus(r, 'paid')} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium">
                          Mark Paid
                        </button>
                      )}
                      {r.status === 'paid' && (
                        <span className="text-xs text-slate-500">
                          {r.paidOn ? new Date(r.paidOn).toLocaleDateString() : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                )}
              />
              <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchRecords} />
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={showGenerate}
        onClose={() => setShowGenerate(false)}
        title="Generate Payroll Record"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowGenerate(false)}>Cancel</Button>
            <Button onClick={generate} disabled={saving}>{saving ? 'Generating...' : 'Generate'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={generate}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">{error}</div>
          )}
          <Select
            label="Employee"
            name="employee"
            value={form.employee}
            onChange={handleChange}
            options={employees.map((e) => ({ value: e._id, label: `${e.user?.name} (${e.employeeId})` }))}
            placeholder="Choose employee"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Month"
              name="month"
              value={form.month}
              onChange={handleChange}
              options={MONTHS.slice(1).map((m, i) => ({ value: String(i + 1), label: m }))}
              placeholder="Month"
              required
            />
            <Input label="Year" type="number" name="year" value={form.year} onChange={handleChange} required min="2020" max="2100" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Base Salary" type="number" name="baseSalary" value={form.baseSalary} onChange={handleChange} placeholder="Defaults to profile" min="0" />
            <Input label="Allowances" type="number" name="allowances" value={form.allowances} onChange={handleChange} placeholder="0" min="0" />
            <Input label="Deductions" type="number" name="deductions" value={form.deductions} onChange={handleChange} placeholder="0" min="0" />
          </div>
          <p className="text-xs text-slate-500">Net pay is calculated automatically: base + allowances − deductions.</p>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default Payroll;
