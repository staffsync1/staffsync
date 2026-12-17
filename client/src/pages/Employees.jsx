import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const statusVariant = { active: 'success', probation: 'warning', inactive: 'secondary', terminated: 'danger' };

const Employees = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchEmployees = useCallback(async (page = 1) => {
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (deptFilter !== 'all') params.set('department', deptFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const res = await api.get(`/employees?${params.toString()}`);
      setEmployees(res.data.data.employees);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter, statusFilter]);

  useEffect(() => {
    fetchEmployees(1);
  }, [fetchEmployees]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data.data);
      } catch { /* optional */ }
    })();
  }, []);

  const canCreate = ['admin', 'hr'].includes(user?.role);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Employees</h1>
            <p className="text-sm text-slate-400 mt-1">
              {pagination.total} employee record(s) in the system.
            </p>
          </div>
          {canCreate && (
            <Button onClick={() => navigate('/employees/new')}>+ Add Employee</Button>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, ID, designation..."
              className="flex-1"
            />
            <Select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              options={[{ value: 'all', label: 'All departments' }, ...departments.map((d) => ({ value: d._id, label: d.name }))]}
              className="w-full md:w-48"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'probation', label: 'Probation' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'terminated', label: 'Terminated' }
              ]}
              className="w-full md:w-44"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <>
              <Table
                headers={['Employee', 'ID', 'Designation', 'Department', 'Status', '']}
                data={employees}
                emptyMessage="No employees found"
                renderRow={(emp) => (
                  <tr
                    key={emp._id}
                    className="hover:bg-slate-800/30 cursor-pointer"
                    onClick={() => navigate(`/employees/${emp._id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-sm font-bold shrink-0 overflow-hidden">
                          {emp.avatar ? (
                            <img src={emp.avatar} alt="" className="h-full w-full object-cover" />
                          ) : (
                            (emp.user?.name || '?')[0].toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-200">{emp.user?.name}</p>
                          <p className="text-xs text-slate-500">{emp.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-300">{emp.employeeId}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{emp.designation || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{emp.department?.name || '—'}</td>
                    <td className="px-6 py-4"><Badge variant={statusVariant[emp.employmentStatus]}>{emp.employmentStatus}</Badge></td>
                    <td className="px-6 py-4 text-right text-xs text-indigo-400 font-medium">View</td>
                  </tr>
                )}
              />
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={fetchEmployees}
              />
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Employees;
