import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import api from '../services/api';

const ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'hr', label: 'HR' },
  { value: 'admin', label: 'Administrator' }
];

const EmployeeNew = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', designation: '', department: '',
    dateOfJoining: '', phone: '', baseSalary: '', role: 'employee',
    employmentStatus: 'active', gender: ''
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data.data);
      } catch { /* optional */ }
    })();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Name, email and password are required');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/employees', form);
      navigate(`/employees/${res.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Add Employee</h1>
          <p className="text-sm text-slate-400 mt-1">Create a new employee record and login account.</p>
        </div>

        <Card>
          <form onSubmit={submit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" name="name" value={form.name} onChange={handleChange} required placeholder="John Carter" />
              <Input label="Email" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="john@company.com" />
              <Input label="Password" type="password" name="password" value={form.password} onChange={handleChange} required placeholder="Min 6 characters" />
              <Input label="Designation" name="designation" value={form.designation} onChange={handleChange} placeholder="Frontend Developer" />
              <Select
                label="Department"
                name="department"
                value={form.department}
                onChange={handleChange}
                options={departments.map((d) => ({ value: d._id, label: d.name }))}
                placeholder="Choose department"
              />
              <Select
                label="Role"
                name="role"
                value={form.role}
                onChange={handleChange}
                options={ROLES}
                placeholder="Choose role"
              />
              <Input label="Date of Joining" type="date" name="dateOfJoining" value={form.dateOfJoining} onChange={handleChange} />
              <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="+1-555-0100" />
              <Input label="Base Salary (monthly)" type="number" name="baseSalary" value={form.baseSalary} onChange={handleChange} placeholder="5000" min="0" />
              <Select
                label="Employment Status"
                name="employmentStatus"
                value={form.employmentStatus}
                onChange={handleChange}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'probation', label: 'Probation' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
              />
              <Select
                label="Gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' }
                ]}
                placeholder="Prefer not to say"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Employee'}
              </Button>
              <Button variant="outline" onClick={() => navigate('/employees')} type="button">
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeNew;
