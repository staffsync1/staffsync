import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck, Plane, Wallet, BookUser, Megaphone, Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import QuoteWidget from '../components/widgets/QuoteWidget';
import HolidaysWidget from '../components/widgets/HolidaysWidget';
import CurrencyWidget from '../components/widgets/CurrencyWidget';
import api from '../services/api';

/* ---------- Small building blocks ---------- */

const StatTile = ({ label, value, sub, tone = 'default' }) => {
  const tones = {
    default: 'text-slate-100',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    danger: 'text-red-400',
    info: 'text-indigo-400'
  };
  return (
    <div className="glass rounded-xl p-5">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</p>
      <p className={`font-display text-[34px] leading-none font-normal mt-2 ${tones[tone]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
};

const QuickAction = ({ to, label, icon: Icon }) => (
  <Link
    to={to}
    className="group glass rounded-xl px-3 py-4 flex flex-col items-center gap-2.5 text-center transition-all duration-200 hover:border-clay/40 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-28px_rgba(37,39,34,0.6)]"
  >
    <span className="grid h-11 w-11 place-items-center rounded-xl bg-clay-wash text-clay transition-colors duration-200 group-hover:bg-clay group-hover:text-paper">
      <Icon size={19} strokeWidth={1.9} />
    </span>
    <span className="text-[13px] font-semibold leading-tight text-slate-400 transition-colors duration-200 group-hover:text-slate-100">
      {label}
    </span>
  </Link>
);

const statusVariant = { pending: 'warning', approved: 'success', rejected: 'danger', cancelled: 'secondary' };

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/* ---------- Dashboard ---------- */

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, annRes] = await Promise.all([
          api.get('/stats/dashboard'),
          api.get('/announcements?limit=3')
        ]);
        setStats(statsRes.data.data);
        setAnnouncements(annRes.data.data.announcements);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const quickCheckIn = async (action) => {
    setChecking(true);
    try {
      await api.post(`/attendance/${action}`);
      const res = await api.get('/stats/dashboard');
      setStats(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-24"><Loader /></div>
      </DashboardLayout>
    );
  }

  const personal = stats?.personal || {};
  const org = stats?.org || {};
  const team = stats?.team || {};
  const role = user?.role;
  const attendance = personal.attendanceToday;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-normal text-slate-100 tracking-tight">
              Hello, {user?.name} 👋
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              {' · '}<span className="text-indigo-400 font-semibold uppercase tracking-wider text-xs">{role}</span>
            </p>
          </div>

          {/* Check in/out quick action */}
          <div className="flex gap-3">
            {!attendance?.checkIn && (
              <Button onClick={() => quickCheckIn('check-in')} disabled={checking}>
                {checking ? '...' : '⚡ Check In'}
              </Button>
            )}
            {attendance?.checkIn && !attendance?.checkOut && (
              <Button variant="danger" onClick={() => quickCheckIn('check-out')} disabled={checking}>
                {checking ? '...' : '🏁 Check Out'}
              </Button>
            )}
            {attendance?.checkOut && (
              <span className="self-center text-sm text-emerald-400 font-medium">✓ Checked out for today</span>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        )}

        {/* ============ EMPLOYEE / PERSONAL STATS ============ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile
            label="Today's Status"
            value={attendance?.status ? attendance.status : '—'}
            sub={attendance?.checkIn ? `In: ${new Date(attendance.checkIn).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}` : 'Not checked in yet'}
            tone={attendance?.status === 'present' ? 'success' : attendance?.status === 'late' ? 'warning' : 'default'}
          />
          <StatTile label="Pending Leaves" value={personal.pendingLeaves ?? 0} sub="Awaiting approval" tone={personal.pendingLeaves > 0 ? 'warning' : 'default'} />
          <StatTile label="Leave Days Taken" value={personal.leaveDaysTaken ?? 0} sub="This year" tone="info" />
          <StatTile label="Reviews Received" value={personal.reviews ?? 0} sub="Performance reviews" />
        </div>

        {/* ============ MANAGER TEAM STATS ============ */}
        {role === 'manager' && (
          <Card title="My Team" subtitle="Team activity at a glance">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <StatTile label="Team Size" value={team.teamSize ?? 0} />
              <StatTile label="Present Today" value={team.presentToday ?? 0} tone="success" />
              <StatTile label="Pending Leaves" value={team.pendingLeaves ?? 0} tone={team.pendingLeaves > 0 ? 'warning' : 'default'} />
              <StatTile label="Reviews" value={team.reviews ?? 0} />
            </div>
            {team.recentLeaves?.length > 0 && (
              <div className="border-t border-slate-800 pt-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Recent Team Leave Requests</p>
                <div className="space-y-2">
                  {team.recentLeaves.map((l) => (
                    <div key={l._id} className="flex items-center justify-between text-sm">
                      <span className="text-slate-300">
                        {l.employee?.user?.name} · <span className="text-slate-500 capitalize">{l.type}</span>
                      </span>
                      <Badge variant={statusVariant[l.status]}>{l.status}</Badge>
                    </div>
                  ))}
                </div>
                <Link to="/leave/approvals" className="inline-block mt-3 text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                  Review all requests →
                </Link>
              </div>
            )}
          </Card>
        )}

        {/* ============ HR / ADMIN ORG STATS ============ */}
        {['hr', 'admin'].includes(role) && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatTile label="Total Employees" value={org.totalEmployees ?? 0} sub={`${org.activeEmployees ?? 0} active`} tone="info" />
              <StatTile label="Present Today" value={org.presentToday ?? 0} sub={org.lateToday ? `${org.lateToday} late` : 'All on time'} tone="success" />
              <StatTile label="Pending Leaves" value={org.pendingLeaves ?? 0} sub="Need approval" tone={org.pendingLeaves > 0 ? 'warning' : 'default'} />
              <StatTile
                label="Payroll This Month"
                value={`$${(org.payrollThisMonth?.totalNet || 0).toLocaleString()}`}
                sub={`${org.payrollThisMonth?.count || 0} record(s)`}
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Department breakdown */}
              <Card title="Headcount by Department" subtitle="Active employees">
                {org.departmentBreakdown?.length > 0 ? (
                  <div className="space-y-4">
                    {org.departmentBreakdown.map((d, i) => {
                      const max = Math.max(...org.departmentBreakdown.map((x) => x.count));
                      return (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-300">{d._id || 'Unassigned'}</span>
                            <span className="text-slate-400 font-semibold">{d.count}</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2.5">
                            <div
                              className="bg-indigo-500 h-2.5 rounded-full"
                              style={{ width: `${(d.count / max) * 100}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No data yet.</p>
                )}
              </Card>

              {/* Attendance trend (7 days) */}
              <Card title="Attendance Trend" subtitle="Last 7 days">
                {org.attendanceTrend?.length > 0 ? (
                  <div className="flex items-end gap-2 h-36">
                    {org.attendanceTrend.map((t) => {
                      const max = Math.max(...org.attendanceTrend.map((x) => x.present), 1);
                      return (
                        <div key={t._id} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-slate-500">{t.present}</span>
                          <div
                            className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-md min-h-[4px]"
                            style={{ height: `${(t.present / max) * 100}%` }}
                            title={`${t._id}: ${t.present} present`}
                          />
                          <span className="text-[9px] text-slate-600">{t._id.slice(5)}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No attendance data for the last week.</p>
                )}
              </Card>
            </div>
          </>
        )}

        {/* ============ QUICK ACTIONS ============ */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-clay mb-3">Quick Actions</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <QuickAction to="/attendance" label="Attendance" icon={CalendarCheck} />
            <QuickAction to="/leave" label="Apply Leave" icon={Plane} />
            <QuickAction to="/payroll/me" label="Payslips" icon={Wallet} />
            <QuickAction to="/directory" label="Directory" icon={BookUser} />
            <QuickAction to="/announcements" label="News" icon={Megaphone} />
            <QuickAction to="/notifications" label="Notifications" icon={Bell} />
          </div>
        </div>

        {/* ============ ANNOUNCEMENTS ============ */}
        {announcements.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">Latest Announcements</p>
              <Link to="/announcements" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">View all →</Link>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {announcements.map((a) => (
                <div key={a._id} className="glass rounded-xl p-4 hover:border-indigo-500/30 transition-all">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h4 className="text-sm font-bold text-slate-100 truncate">{a.title}</h4>
                    {a.priority === 'urgent' || a.priority === 'high' ? (
                      <Badge variant={a.priority === 'urgent' ? 'danger' : 'warning'}>{a.priority}</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{a.body}</p>
                  <p className="text-[10px] text-slate-600 mt-2">{fmt(a.createdAt)} · {a.author?.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============ EXTERNAL WIDGETS ============ */}
        <div className="grid lg:grid-cols-3 gap-5">
          <QuoteWidget />
          <HolidaysWidget />
          <CurrencyWidget />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
