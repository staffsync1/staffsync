import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Loader from '../components/Loader';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const roleVariant = { admin: 'danger', hr: 'warning', manager: 'info', employee: 'primary' };
const ROLES = [
  { value: 'admin', label: 'Administrator' },
  { value: 'hr', label: 'HR' },
  { value: 'manager', label: 'Manager' },
  { value: 'employee', label: 'Employee' }
];

const AdminUsers = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchUsers = useCallback(async (page = 1) => {
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (roleFilter !== 'all') params.set('role', roleFilter);
      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data.data.users);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    fetchUsers(1);
  }, [fetchUsers]);

  const changeRole = async (u, role) => {
    try {
      await api.put(`/users/${u._id}/role`, { role });
      await fetchUsers(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update role');
    }
  };

  const toggleStatus = async (u) => {
    try {
      await api.put(`/users/${u._id}/status`, { isActive: !u.isActive });
      await fetchUsers(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const deleteUser = async () => {
    if (!confirmDelete) return;
    try {
      await api.delete(`/users/${confirmDelete._id}`);
      setConfirmDelete(null);
      await fetchUsers(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
      setConfirmDelete(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">User Management</h1>
          <p className="text-sm text-slate-400 mt-1">{pagination.total} user account(s) — control roles and access.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="flex-1"
            />
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[{ value: 'all', label: 'All roles' }, ...ROLES]}
              className="w-full md:w-48"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : (
            <>
              <Table
                headers={['User', 'Role', 'Status', 'Last Login', 'Actions']}
                data={users}
                emptyMessage="No users found"
                renderRow={(u) => {
                  const isSelf = u._id === me?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-sm font-bold">
                            {(u.name || '?')[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-200">
                              {u.name} {isSelf && <span className="text-[10px] text-indigo-400 font-bold">(you)</span>}
                            </p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {isSelf ? (
                          <Badge variant={roleVariant[u.role]}>{u.role}</Badge>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => changeRole(u, e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-md px-2 py-1 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          >
                            {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => !isSelf && toggleStatus(u)}
                          disabled={isSelf}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                            u.isActive
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                          } ${isSelf ? 'cursor-not-allowed opacity-70' : ''}`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {!isSelf && (
                          <button
                            onClick={() => setConfirmDelete(u)}
                            className="text-xs text-red-400 hover:text-red-300 font-medium"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                }}
              />
              <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchUsers} />
            </>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteUser}
        title="Delete User"
        message={`Delete "${confirmDelete?.name}"? This permanently removes their account and employee record.`}
        confirmText="Delete"
        variant="danger"
      />
    </DashboardLayout>
  );
};

export default AdminUsers;
