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
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const Shifts = () => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showShift, setShowShift] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shiftForm, setShiftForm] = useState({ name: '', startTime: '', endTime: '', description: '', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] });
  const [assignForm, setAssignForm] = useState({ employee: '', shift: '', startDate: '' });

  const canManage = ['admin', 'hr', 'manager'].includes(user?.role);
  const canEditShift = ['admin', 'hr'].includes(user?.role);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get('/shifts');
      setShifts(res.data.data.shifts);
      setAssignments(res.data.data.assignments);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load shifts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (canManage) {
      (async () => {
        try {
          const res = await api.get('/employees?limit=100');
          setEmployees(res.data.data.employees);
        } catch { /* optional */ }
      })();
    }
  }, [canManage]);

  const toggleDay = (day) => {
    setShiftForm((f) => ({
      ...f,
      workDays: f.workDays.includes(day) ? f.workDays.filter((d) => d !== day) : [...f.workDays, day]
    }));
  };

  const saveShift = async (e) => {
    e.preventDefault();
    if (!shiftForm.name || !shiftForm.startTime || !shiftForm.endTime) {
      setError('Name and times are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/shifts', shiftForm);
      setShowShift(false);
      setShiftForm({ name: '', startTime: '', endTime: '', description: '', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create shift');
    } finally {
      setSaving(false);
    }
  };

  const saveAssignment = async (e) => {
    e.preventDefault();
    if (!assignForm.employee || !assignForm.shift || !assignForm.startDate) {
      setError('All fields are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/shifts/assign', assignForm);
      setShowAssign(false);
      setAssignForm({ employee: '', shift: '', startDate: '' });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign shift');
    } finally {
      setSaving(false);
    }
  };

  const removeAssignment = async (id) => {
    if (!window.confirm('Remove this shift assignment?')) return;
    try {
      await api.delete(`/shifts/assignments/${id}`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove assignment');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Work Shifts</h1>
            <p className="text-sm text-slate-400 mt-1">Define shifts and assign them to employees.</p>
          </div>
          {canManage && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAssign(true)}>Assign Shift</Button>
              <Button onClick={() => setShowShift(true)}>+ New Shift</Button>
            </div>
          )}
        </div>

        {error && !showShift && !showAssign && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : (
          <>
            {/* Shift definitions */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {shifts.map((s) => (
                <div key={s._id} className="glass rounded-xl p-5 hover:border-indigo-500/30 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-bold text-slate-100">{s.name}</h3>
                    <Badge variant="primary">{s.startTime} – {s.endTime}</Badge>
                  </div>
                  <p className="text-xs text-slate-400 mb-3">{s.description || 'No description'}</p>
                  <div className="flex flex-wrap gap-1">
                    {DAYS.map((d) => (
                      <span
                        key={d}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          s.workDays?.includes(d)
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : 'bg-slate-800 text-slate-600 border border-slate-700'
                        }`}
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {shifts.length === 0 && (
                <p className="text-sm text-slate-500 col-span-full">No shifts defined yet.</p>
              )}
            </div>

            {/* Assignments */}
            <Card title="Shift Assignments" subtitle="Current employee → shift mappings">
              <Table
                headers={['Employee', 'Shift', 'Start Date', 'End Date', 'Assigned By', '']}
                data={assignments}
                emptyMessage="No shift assignments yet"
                renderRow={(a) => (
                  <tr key={a._id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-200">{a.employee?.user?.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{a.employee?.employeeId}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {a.shift?.name} <span className="text-slate-500">({a.shift?.startTime}–{a.shift?.endTime})</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{new Date(a.startDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {a.endDate ? new Date(a.endDate).toLocaleDateString() : <Badge variant="success">Active</Badge>}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{a.assignedBy?.name || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      {canEditShift && !a.endDate && (
                        <button onClick={() => removeAssignment(a._id)} className="text-xs text-red-400 hover:text-red-300 font-medium">
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              />
            </Card>
          </>
        )}
      </div>

      {/* New shift modal */}
      <Modal
        isOpen={showShift}
        onClose={() => setShowShift(false)}
        title="New Shift"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowShift(false)}>Cancel</Button>
            <Button onClick={saveShift} disabled={saving}>{saving ? 'Saving...' : 'Create Shift'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={saveShift}>
          <Input label="Shift Name" name="name" value={shiftForm.name} onChange={(e) => setShiftForm({ ...shiftForm, name: e.target.value })} required placeholder="e.g. Morning Shift" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time" type="time" name="startTime" value={shiftForm.startTime} onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })} required />
            <Input label="End Time" type="time" name="endTime" value={shiftForm.endTime} onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Work Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                    shiftForm.workDays.includes(d)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <Textarea label="Description" name="description" value={shiftForm.description} onChange={(e) => setShiftForm({ ...shiftForm, description: e.target.value })} rows={2} />
        </form>
      </Modal>

      {/* Assign modal */}
      <Modal
        isOpen={showAssign}
        onClose={() => setShowAssign(false)}
        title="Assign Shift"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAssign(false)}>Cancel</Button>
            <Button onClick={saveAssignment} disabled={saving}>{saving ? 'Assigning...' : 'Assign'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={saveAssignment}>
          <Select
            label="Employee"
            name="employee"
            value={assignForm.employee}
            onChange={(e) => setAssignForm({ ...assignForm, employee: e.target.value })}
            options={employees.map((e) => ({ value: e._id, label: `${e.user?.name} (${e.employeeId})` }))}
            placeholder="Choose employee"
            required
          />
          <Select
            label="Shift"
            name="shift"
            value={assignForm.shift}
            onChange={(e) => setAssignForm({ ...assignForm, shift: e.target.value })}
            options={shifts.map((s) => ({ value: s._id, label: `${s.name} (${s.startTime}–${s.endTime})` }))}
            placeholder="Choose shift"
            required
          />
          <Input
            label="Start Date"
            type="date"
            name="startDate"
            value={assignForm.startDate}
            onChange={(e) => setAssignForm({ ...assignForm, startDate: e.target.value })}
            required
          />
          <p className="text-xs text-slate-500">Any existing active assignment for this employee will be ended automatically.</p>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default Shifts;
