import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const statusVariant = { active: 'success', probation: 'warning', inactive: 'secondary', terminated: 'danger' };

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  const fetchEmployee = useCallback(async () => {
    try {
      const res = await api.get(`/employees/${id}`);
      setEmployee(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employee');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEmployee();
  }, [fetchEmployee]);

  const openEdit = () => {
    setForm({
      name: employee.user?.name || '',
      email: employee.user?.email || '',
      designation: employee.designation || '',
      phone: employee.phone || '',
      address: employee.address || '',
      employmentStatus: employee.employmentStatus,
      baseSalary: employee.baseSalary || 0
    });
    setShowEdit(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.put(`/employees/${id}`, form);
      setShowEdit(false);
      await fetchEmployee();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update employee');
    } finally {
      setSaving(false);
    }
  };

  const canEdit = ['admin', 'hr'].includes(user?.role);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-20"><Loader /></div>
      </DashboardLayout>
    );
  }

  if (!employee) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-slate-400 mb-4">{error || 'Employee not found'}</p>
          <Button variant="outline" onClick={() => navigate('/employees')}>Back to Employees</Button>
        </div>
      </DashboardLayout>
    );
  }

  const rows = [
    ['Employee ID', employee.employeeId],
    ['Email', employee.user?.email],
    ['Designation', employee.designation || '—'],
    ['Department', employee.department?.name || '—'],
    ['Reports To', employee.manager?.employeeId || '—'],
    ['Employment Status', employee.employmentStatus],
    ['Date of Joining', employee.dateOfJoining ? new Date(employee.dateOfJoining).toLocaleDateString() : '—'],
    ['Phone', employee.phone || '—'],
    ['Address', employee.address || '—'],
    ['Base Salary', employee.baseSalary ? `${employee.currency} ${employee.baseSalary.toLocaleString()}` : '—'],
    ['Account Role', employee.user?.role],
    ['Last Login', employee.user?.lastLogin ? new Date(employee.user.lastLogin).toLocaleString() : 'Never']
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-2xl font-bold overflow-hidden shrink-0">
              {employee.avatar ? (
                <img src={employee.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                (employee.user?.name || '?')[0].toUpperCase()
              )}
            </div>
            <div>
              <h1 className="font-display text-[1.7rem] md:text-[2.2rem] font-normal text-slate-100 tracking-tight">{employee.user?.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-slate-400">{employee.designation || 'No designation'}</span>
                <Badge variant={statusVariant[employee.employmentStatus]}>{employee.employmentStatus}</Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/employees')}>Back</Button>
            {canEdit && <Button onClick={openEdit}>Edit Employee</Button>}
          </div>
        </div>

        {error && !showEdit && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <Card title="Employee Information">
            <div className="space-y-3.5">
              {rows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-3 gap-4 items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
                  <span className="col-span-2 text-sm text-slate-200 break-words">{value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Account & Emergency Contact">
            <div className="space-y-3.5">
              <div className="grid grid-cols-3 gap-4 items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Account ID</span>
                <span className="col-span-2 text-sm text-slate-300 font-mono break-all">{employee.user?._id}</span>
              </div>
              <div className="grid grid-cols-3 gap-4 items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Gender</span>
                <span className="col-span-2 text-sm text-slate-200 capitalize">{employee.gender || '—'}</span>
              </div>
              <div className="grid grid-cols-3 gap-4 items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Created</span>
                <span className="col-span-2 text-sm text-slate-200">
                  {new Date(employee.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="border-t border-slate-800 pt-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Emergency Contact</p>
                <p className="text-sm text-slate-300">
                  {employee.emergencyContact?.name
                    ? `${employee.emergencyContact.name} (${employee.emergencyContact.relation || 'N/A'}) — ${employee.emergencyContact.phone || 'no phone'}`
                    : 'Not provided'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        title="Edit Employee"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowEdit(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={save}>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name" name="name" value={form.name} onChange={handleChange} required />
            <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
            <Input label="Designation" name="designation" value={form.designation} onChange={handleChange} />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
            <Input label="Base Salary" type="number" name="baseSalary" value={form.baseSalary} onChange={handleChange} />
            <Select
              label="Status"
              name="employmentStatus"
              value={form.employmentStatus}
              onChange={handleChange}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'probation', label: 'Probation' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'terminated', label: 'Terminated' }
              ]}
            />
          </div>
          <Input label="Address" name="address" value={form.address} onChange={handleChange} />
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default EmployeeDetail;
