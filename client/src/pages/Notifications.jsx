import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const typeIcon = {
  leave: '🗓️',
  payroll: '💰',
  announcement: '📣',
  performance: '📈',
  attendance: '⏰',
  general: 'ℹ️'
};

const Notifications = () => {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchNotifications = useCallback(async (page = 1) => {
    try {
      const qs = filter === 'unread' ? `?page=${page}&limit=15&unread=true` : `?page=${page}&limit=15`;
      const res = await api.get(`/notifications${qs}`);
      setItems(res.data.data.notifications);
      setUnread(res.data.data.unreadCount);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchNotifications(1);
  }, [fetchNotifications]);

  const markRead = async (n) => {
    if (n.isRead) return;
    try {
      await api.put(`/notifications/${n._id}/read`);
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
    } catch { /* ignore */ }
  };

  const markAll = async () => {
    try {
      await api.put('/notifications/read-all');
      setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
      setUnread(0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark all as read');
    }
  };

  const removeOne = async (n) => {
    try {
      await api.delete(`/notifications/${n._id}`);
      await fetchNotifications(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete notification');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">Notifications</h1>
            <p className="text-sm text-slate-400 mt-1">
              {unread > 0 ? <span className="text-indigo-400 font-semibold">{unread} unread</span> : 'You are all caught up.'}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="flex gap-1 bg-slate-800 rounded-lg p-1">
              {['all', 'unread'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors ${
                    filter === f ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            {unread > 0 && (
              <Button variant="outline" size="sm" onClick={markAll}>Mark all read</Button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        <Card>
          {loading ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : items.length === 0 ? (
            <EmptyState
              title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
              description="Notifications about leaves, payroll and announcements will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-800/80">
              {items.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-4 px-2 py-4 hover:bg-slate-800/30 transition-colors ${!n.isRead ? 'bg-indigo-500/5' : ''}`}
                >
                  <span className="text-xl shrink-0 mt-0.5">{typeIcon[n.type] || 'ℹ️'}</span>
                  <div className="flex-1 min-w-0" onClick={() => markRead(n)}>
                    <div className="flex items-center gap-2">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />}
                      <p className={`text-sm ${!n.isRead ? 'font-bold text-slate-100' : 'font-medium text-slate-300'}`}>
                        {n.title}
                      </p>
                      <Badge variant="secondary" className="capitalize text-[10px]">{n.type}</Badge>
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{n.message}</p>
                    <p className="text-xs text-slate-600 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-3 shrink-0">
                    {!n.isRead && (
                      <button onClick={() => markRead(n)} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                        Read
                      </button>
                    )}
                    <button onClick={() => removeOne(n)} className="text-xs text-slate-500 hover:text-red-400 font-medium">
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={fetchNotifications}
        />
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
