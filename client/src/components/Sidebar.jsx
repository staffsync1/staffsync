import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CalendarCheck, Plane,
  Wallet, Clock, TrendingUp, BookUser, Bell, Megaphone,
  BarChart3, ShieldCheck, User, ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'My Profile', path: '/profile', icon: User, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'My Attendance', path: '/attendance', icon: CalendarCheck, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'My Leave', path: '/leave', icon: Plane, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'My Payroll', path: '/payroll/me', icon: Wallet, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'My Performance', path: '/performance/me', icon: TrendingUp, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'Notifications', path: '/notifications', icon: Bell, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'Announcements', path: '/announcements', icon: Megaphone, roles: ['admin', 'hr', 'manager', 'employee'] },
  { name: 'Directory', path: '/directory', icon: BookUser, roles: ['admin', 'hr', 'manager', 'employee'] },

  // Management
  { name: 'Employees', path: '/employees', icon: Users, roles: ['admin', 'hr', 'manager'] },
  { name: 'Departments', path: '/departments', icon: Building2, roles: ['admin', 'hr', 'manager'] },
  { name: 'Team Attendance', path: '/attendance/team', icon: CalendarCheck, roles: ['admin', 'hr', 'manager'] },
  { name: 'Leave Approvals', path: '/leave/approvals', icon: Plane, roles: ['admin', 'hr', 'manager'] },
  { name: 'Payroll', path: '/payroll', icon: Wallet, roles: ['admin', 'hr'] },
  { name: 'Shifts', path: '/shifts', icon: Clock, roles: ['admin', 'hr', 'manager'] },
  { name: 'Performance Reviews', path: '/performance', icon: TrendingUp, roles: ['admin', 'hr', 'manager'] },
  { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['admin', 'hr', 'manager'] },

  // Admin only
  { name: 'User Management', path: '/admin/users', icon: ShieldCheck, roles: ['admin'] },
];

const SectionHeader = ({ label, collapsed, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={!collapsed}
    className="flex w-full items-center justify-between px-3 py-1 text-xs font-bold uppercase tracking-widest text-slate-500 transition-colors hover:text-clay"
  >
    {label}
    <ChevronDown
      size={14}
      className={`transition-transform duration-200 ${collapsed ? '-rotate-90' : ''}`}
    />
  </button>
);

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState({ overview: false, management: false });
  const toggleSection = (key) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  const links = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  // Split into personal vs management sections
  const managementPaths = new Set(['/employees', '/departments', '/attendance/team', '/leave/approvals', '/payroll', '/shifts', '/performance', '/reports', '/admin/users']);
  const personalLinks = links.filter((l) => !managementPaths.has(l.path));
  const managementLinks = links.filter((l) => managementPaths.has(l.path));

  const renderLink = (link) => {
    const Icon = link.icon;
    return (
      <NavLink
        key={link.path}
        to={link.path}
        onClick={() => window.innerWidth < 768 && document.dispatchEvent(new CustomEvent('close-sidebar'))}
        className={({ isActive }) =>
          `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
            : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
          }`
        }
      >
        <Icon size={17} />
        <span>{link.name}</span>
      </NavLink>
    );
  };

  return (
    <aside
      className={`fixed md:sticky top-[73px] left-0 h-[calc(100vh-73px)] w-64 glass border-r border-slate-800 transition-transform duration-300 z-30 md:translate-x-0 overflow-y-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >
      <div className="p-5 flex flex-col gap-6">
        <div>
          <SectionHeader
            label="Overview"
            collapsed={collapsed.overview}
            onToggle={() => toggleSection('overview')}
          />
          {!collapsed.overview && (
            <nav className="mt-3 space-y-1">
              {personalLinks.map(renderLink)}
            </nav>
          )}
        </div>

        {managementLinks.length > 0 && (
          <div>
            <SectionHeader
              label="Management"
              collapsed={collapsed.management}
              onToggle={() => toggleSection('management')}
            />
            {!collapsed.management && (
              <nav className="mt-3 space-y-1">
                {managementLinks.map(renderLink)}
              </nav>
            )}
          </div>
        )}

        {user && (
          <div className="border-t border-slate-800/80 pt-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 block mb-2">
              Signed in as
            </span>
            <div className="px-3 space-y-1">
              <p className="text-sm font-semibold text-slate-200 truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-full">
                {user.role}
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
