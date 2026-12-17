import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import api from '../services/api';

const RATING_FIELDS = [
  { key: 'goals', label: 'Goal Achievement' },
  { key: 'communication', label: 'Communication' },
  { key: 'teamwork', label: 'Teamwork' },
  { key: 'punctuality', label: 'Punctuality' },
  { key: 'productivity', label: 'Productivity' }
];

const currentYear = new Date().getFullYear();
const PERIODS = [];
for (let y = currentYear; y >= currentYear - 2; y--) {
  PERIODS.push({ value: `${y}-Q1`, label: `${y} Q1` });
  PERIODS.push({ value: `${y}-Q2`, label: `${y} Q2` });
  PERIODS.push({ value: `${y}-Q3`, label: `${y} Q3` });
  PERIODS.push({ value: `${y}-Q4`, label: `${y} Q4` });
}

const PerformanceNew = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    employee: '', period: '', status: 'draft',
    strengths: '', improvements: '', comments: ''
  });
  const [ratings, setRatings] = useState({
    goals: 3, communication: 3, teamwork: 3, punctuality: 3, productivity: 3
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/employees?limit=100');
        setEmployees(res.data.data.employees);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load employees');
      }
    })();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const setRating = (key, value) => setRatings({ ...ratings, [key]: Number(value) });

  const overall = (
    Object.values(ratings).reduce((a, b) => a + b, 0) / Object.keys(ratings).length
  ).toFixed(1);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.employee || !form.period) {
      setError('Employee and period are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/performance', { ...form, ratings });
      navigate('/performance');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create review');
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">New Performance Review</h1>
          <p className="text-sm text-slate-400 mt-1">Evaluate an employee across key performance areas.</p>
        </div>

        <Card>
          <form onSubmit={submit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <Select
                label="Employee"
                name="employee"
                value={form.employee}
                onChange={handleChange}
                options={employees.map((e) => ({ value: e._id, label: `${e.user?.name} (${e.employeeId})` }))}
                placeholder="Choose employee"
                required
                className="sm:col-span-2"
              />
              <Select
                label="Review Period"
                name="period"
                value={form.period}
                onChange={handleChange}
                options={PERIODS}
                placeholder="Choose period"
                required
              />
            </div>

            <div className="border-t border-slate-800 pt-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ratings (1–5)</span>
                <span className="text-sm font-extrabold text-amber-400">
                  Overall: {overall}/5
                </span>
              </div>
              <div className="space-y-4">
                {RATING_FIELDS.map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-4">
                    <span className="text-sm text-slate-400 w-40">{label}</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="1"
                      value={ratings[key]}
                      onChange={(e) => setRating(key, e.target.value)}
                      className="flex-1 accent-indigo-500"
                    />
                    <div className="flex gap-1 w-28 justify-end">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`text-sm ${n <= ratings[key] ? 'text-amber-400' : 'text-slate-700'}`}>★</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5 space-y-4">
              <Textarea label="Strengths" name="strengths" value={form.strengths} onChange={handleChange} rows={2} placeholder="What does this employee do well?" />
              <Textarea label="Areas for Improvement" name="improvements" value={form.improvements} onChange={handleChange} rows={2} placeholder="Where can they grow?" />
              <Textarea label="Additional Comments" name="comments" value={form.comments} onChange={handleChange} rows={2} placeholder="Any other feedback..." />
              <Select
                label="Initial Status"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={[
                  { value: 'draft', label: 'Draft (visible only to reviewers)' },
                  { value: 'shared', label: 'Shared with employee' },
                  { value: 'completed', label: 'Completed' }
                ]}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create Review'}</Button>
              <Button variant="outline" type="button" onClick={() => navigate('/performance')}>Cancel</Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PerformanceNew;
