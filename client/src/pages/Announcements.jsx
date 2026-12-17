import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const priorityVariant = { low: 'secondary', normal: 'info', high: 'warning', urgent: 'danger' };

const Announcements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const canPost = ['admin', 'hr', 'manager'].includes(user?.role);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', audience: 'all', department: '', priority: 'normal' });

  const fetchAnnouncements = useCallback(async (page = 1) => {
    try {
      const res = await api.get(`/announcements?page=${page}&limit=8`);
      setAnnouncements(res.data.data.announcements);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements(1);
  }, [fetchAnnouncements]);

  useEffect(() => {
    if (canPost) {
      (async () => {
        try {
          const res = await api.get('/departments');
          setDepartments(res.data.data);
        } catch { /* optional */ }
      })();
    }
  }, [canPost]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setError('Title and body are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/announcements', form);
      setShowModal(false);
      setForm({ title: '', body: '', audience: 'all', department: '', priority: 'normal' });
      await fetchAnnouncements(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post announcement');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (a) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${a._id}`);
      await fetchAnnouncements(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  const priorityLabel = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Announcements</h1>
            <p className="text-sm text-slate-400 mt-1">Company news and updates for your team.</p>
          </div>
          {canPost && <Button onClick={() => setShowModal(true)}>+ New Announcement</Button>}
        </div>

        {error && !showModal && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader /></div>
        ) : announcements.length === 0 ? (
          <EmptyState
            title="No announcements"
            description="Company announcements shared by HR and managers will appear here."
            actionText={canPost ? 'Post Announcement' : undefined}
            onAction={() => setShowModal(true)}
          />
        ) : (
          <div className="space-y-4">
            {announcements.map((a) => (
              <div key={a._id} className="glass rounded-xl p-5 hover:border-indigo-500/30 transition-all">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-100">{a.title}</h3>
                    <Badge variant={priorityVariant[a.priority]}>{priorityLabel[a.priority]}</Badge>
                    {a.audience !== 'all' && (
                      <Badge variant="secondary" className="capitalize">{a.audience}{a.department ? `: ${a.department?.name}` : ''}</Badge>
                    )}
                  </div>
                  {canPost && (
                    <button onClick={() => remove(a)} className="text-xs text-slate-500 hover:text-red-400 font-medium shrink-0">
                      Delete
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{a.body}</p>
                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-800/70">
                  <div className="h-6 w-6 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-[10px] font-bold">
                    {(a.author?.name || '?')[0].toUpperCase()}
                  </div>
                  <span className="text-xs text-slate-500">
                    {a.author?.name} · {new Date(a.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={fetchAnnouncements} />
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Announcement"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={submit} disabled={saving}>{saving ? 'Posting...' : 'Post Announcement'}</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={submit}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">{error}</div>
          )}
          <Input label="Title" name="title" value={form.title} onChange={handleChange} required placeholder="Announcement title" />
          <Textarea label="Body" name="body" value={form.body} onChange={handleChange} rows={4} required placeholder="Write the announcement..." />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Audience"
              name="audience"
              value={form.audience}
              onChange={handleChange}
              options={[
                { value: 'all', label: 'Everyone' },
                { value: 'department', label: 'Department' },
                { value: 'team', label: 'My Team' }
              ]}
            />
            <Select
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' }
              ]}
            />
          </div>
          {form.audience === 'department' && (
            <Select
              label="Department"
              name="department"
              value={form.department}
              onChange={handleChange}
              options={departments.map((d) => ({ value: d._id, label: d.name }))}
              placeholder="Choose department"
            />
          )}
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default Announcements;
