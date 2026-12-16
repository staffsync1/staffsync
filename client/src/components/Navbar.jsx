import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Menu, Bell, CheckCheck } from 'lucide-react';
import Button from './Button';
import api from '../services/api';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Poll unread count
  useEffect(() => {
    if (!user) return;
    const fetchCount = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        setUnread(res.data.data.count);
      } catch {
        /* ignore */
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleDropdown = async () => {
    const next = !open;
    setOpen(next);
    if (next && items.length === 0) {
      setLoading(true);
      try {
        const res = await api.get('/notifications?limit=8');
        setItems(res.data.data.notifications);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setUnread(0);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      /* ignore */
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass border-b border-slate-800 sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-slate-400 hover:text-slate-100 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <Menu size={20} />
          </button>
        )}
        <Link to="/" className="text-xl font-extrabold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent tracking-tight">
          StaffSync
        </Link>
      </div>

      <div className="flex items-center space-x-4">
        {user ? (
          <>
            {/* Notification bell */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={toggleDropdown}
                className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 text-[10px] font-bold leading-4 text-center text-white bg-rose-500 rounded-full">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] glass rounded-xl shadow-2xl shadow-black/40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                    <span className="text-sm font-bold text-slate-200">Notifications</span>
                    {unread > 0 && (
                      <button
                        onClick={markAllRead}
                        className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                      >
                        <CheckCheck size={13} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {loading ? (
                      <p className="p-4 text-sm text-slate-500">Loading...</p>
                    ) : items.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500">No notifications yet</p>
                    ) : (
                      items.map((n) => (
                        <Link
                          key={n._id}
                          to={n.link || '/notifications'}
                          onClick={() => setOpen(false)}
                          className={`block px-4 py-3 border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors ${!n.isRead ? 'bg-indigo-500/5' : ''}`}
                        >
                          <div className="flex items-start gap-2">
                            {!n.isRead && <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-indigo-400 shrink-0" />}
                            <div className={!n.isRead ? '' : 'pl-3.5'}>
                              <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                              <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                  <Link
                    to="/notifications"
                    onClick={() => setOpen(false)}
                    className="block px-4 py-2.5 text-xs text-center text-indigo-400 hover:bg-slate-800/40 font-medium"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/profile"
              className="flex items-center space-x-2 text-sm text-slate-300 hover:text-indigo-400 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <UserIcon size={16} />
              </div>
              <span className="hidden sm:inline font-semibold">{user.name}</span>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout} className="flex items-center space-x-1.5 border-slate-700 text-slate-300 hover:bg-slate-800/80">
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (
          <div className="space-x-3">
            <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-indigo-400 transition-colors">
              Login
            </Link>
            <Link to="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
