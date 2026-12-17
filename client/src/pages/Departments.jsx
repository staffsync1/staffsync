import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Departments = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const canManage = ['admin', 'hr'].includes(user?.role);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    setForm({ name: dept.name, description: dept.description || '' });
    setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Department name is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await api.put(`/departments/${editing._id}`, form);
      } else {
        await api.post('/departments', form);
      }
      setShowModal(false);
      await fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (dept) => {
    if (!window.confirm(`Delete "${dept.name}"? Employees will be unassigned but not deleted.`)) return;
    try {
      await api.delete(`/departments/${dept._id}`);
      await fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete department');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Departments</h1>
            <p className="text-sm text-slate-400 mt-1">{departments.length} department(s) in the organization.</p>
          </div>
          {canManage && <Button onClick={openCreate}>+ New Department</Button>}
        </div>

        {error && !showModal && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><Loader /></div>
        ) : departments.length === 0 ? (
          <EmptyState
            title="No departments yet"
            description="Create your first department to start organizing your workforce."
            actionText={canManage ? 'Create Department' : undefined}
            onAction={openCreate}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departments.map((d) => (
              <div key={d._id} className="glass rounded-xl p-5 hover:border-indigo-500/30 transition-all flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
                    {d.name[0].toUpperCase()}
                  </div>
                  {canManage && (
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(d)} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">Edit</button>
                      <button onClick={() => remove(d)} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete</button>
                    </div>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-100">{d.name}</h3>
                <p className="text-xs text-slate-400 mt-1 flex-1 line-clamp-2">{d.description || 'No description'}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
                  <span className="text-xs text-slate-500">
                    <span className="font-bold text-slate-300">{d.employeeCount ?? 0}</span> member(s)
                  </span>
                  {d.head && (
                    <span className="text-xs text-slate-500">Head: <span className="text-slate-300">{d.head.employeeId}</span></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Department' : 'New Department'}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Create'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={save}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">{error}</div>
          )}
          <Input label="Department Name" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Engineering" />
          <Textarea label="Description" name="description" value={form.description} onChange={handleChange} rows={3} placeholder="What does this department do?" />
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default Departments;
