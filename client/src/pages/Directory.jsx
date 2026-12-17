import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const Directory = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const fetchDirectory = useCallback(async (page = 1) => {
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.set('search', search);
      if (deptFilter !== 'all') params.set('department', deptFilter);
      const res = await api.get(`/directory?${params.toString()}`);
      setEmployees(res.data.data.employees);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load directory');
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter]);

  useEffect(() => {
    fetchDirectory(1);
  }, [fetchDirectory]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data.data);
      } catch { /* optional */ }
    })();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Employee Directory</h1>
          <p className="text-sm text-slate-400 mt-1">{pagination.total} colleague(s) — find and connect with your team.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <div className="flex flex-col md:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, designation, ID..."
            className="flex-1"
          />
          <Select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            options={[{ value: 'all', label: 'All departments' }, ...departments.map((d) => ({ value: d._id, label: d.name }))]}
            className="w-full md:w-52"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : employees.length === 0 ? (
          <EmptyState title="No employees found" description="Try adjusting your search or filters." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {employees.map((e) => (
              <div key={e._id} className="glass rounded-xl p-5 text-center hover:border-indigo-500/40 transition-all group">
                <div className="h-16 w-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 mx-auto flex items-center justify-center text-indigo-400 text-xl font-bold overflow-hidden">
                  {e.avatar ? (
                    <img src={e.avatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    (e.user?.name || '?')[0].toUpperCase()
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-100 mt-3 truncate">{e.user?.name}</h3>
                <p className="text-xs text-slate-400 truncate">{e.designation || 'No designation'}</p>
                <div className="mt-3 pt-3 border-t border-slate-800 space-y-1">
                  <p className="text-xs text-slate-500">
                    <span className="text-indigo-400 font-mono">{e.employeeId}</span>
                    {e.department?.name && <span> · {e.department.name}</span>}
                  </p>
                  <p className="text-xs text-slate-500 truncate" title={e.user?.email}>{e.user?.email}</p>
                  {e.phone && <p className="text-xs text-slate-500">{e.phone}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchDirectory} />
      </div>
    </DashboardLayout>
  );
};

export default Directory;
