import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import api from '../services/api';

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const statusVariant = { draft: 'secondary', processed: 'info', paid: 'success' };

const MyPayroll = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/payroll/me');
        setRecords(res.data.data.records);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load salary records');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const money = (n) => `${records[0]?.currency || 'USD'} ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">My Payroll</h1>
          <p className="text-sm text-slate-400 mt-1">Your salary records and payslips.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card title="Salary History" subtitle="Click a record to view the full payslip">
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <Table
              headers={['Period', 'Gross Pay', 'Deductions', 'Net Pay', 'Status', '']}
              data={records}
              emptyMessage="No salary records published yet"
              renderRow={(r) => (
                <tr key={r._id} className="hover:bg-slate-800/30 cursor-pointer" onClick={() => setSelected(r)}>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-200">{MONTHS[r.month]} {r.year}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{money(r.grossPay)}</td>
                  <td className="px-6 py-4 text-sm text-red-400">-{money(r.totalDeductions)}</td>
                  <td className="px-6 py-4 text-sm font-bold text-emerald-400">{money(r.netPay)}</td>
                  <td className="px-6 py-4"><Badge variant={statusVariant[r.status]}>{r.status}</Badge></td>
                  <td className="px-6 py-4 text-right text-xs text-indigo-400 font-medium">View</td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      {/* Payslip modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Payslip" size="md">
        {selected && (
          <div className="space-y-5" id="payslip">
            <div className="text-center border-b border-slate-800 pb-4">
              <h3 className="text-lg font-extrabold text-slate-100">StaffSync</h3>
              <p className="text-xs text-slate-400 mt-1">Salary Slips — {MONTHS[selected.month]} {selected.year}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-slate-400">Employee</div>
              <div className="text-slate-200 font-medium text-right">{selected.employee?.user?.name || '—'}</div>
              <div className="text-slate-400">Employee ID</div>
              <div className="text-slate-200 font-medium text-right">{selected.employee?.employeeId || '—'}</div>
              <div className="text-slate-400">Payment Method</div>
              <div className="text-slate-200 font-medium text-right">{selected.paymentMethod}</div>
              <div className="text-slate-400">Status</div>
              <div className="text-right"><Badge variant={statusVariant[selected.status]}>{selected.status}</Badge></div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Base Salary</span>
                <span className="text-slate-200">{money(selected.baseSalary)}</span>
              </div>
              {(selected.allowances || []).map((a, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-slate-400">+ {a.type}</span>
                  <span className="text-emerald-400">{money(a.amount)}</span>
                </div>
              ))}
              {(selected.bonuses || []).map((b, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-slate-400">+ {b.type}</span>
                  <span className="text-emerald-400">{money(b.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between font-semibold border-t border-slate-800 pt-2">
                <span className="text-slate-300">Gross Pay</span>
                <span className="text-slate-100">{money(selected.grossPay)}</span>
              </div>
              {(selected.deductions || []).map((d, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-slate-400">− {d.type}</span>
                  <span className="text-red-400">{money(d.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-base border-t border-slate-800 pt-3">
                <span className="text-slate-200">Net Pay</span>
                <span className="text-emerald-400">{money(selected.netPay)}</span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2 text-xs font-semibold text-indigo-400 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/10 transition-colors"
            >
              Print Payslip
            </button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default MyPayroll;
