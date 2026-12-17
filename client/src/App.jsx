import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Public
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

// Core
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

// Self-service
import Attendance from './pages/Attendance';
import Leave from './pages/Leave';
import MyPayroll from './pages/MyPayroll';
import MyPerformance from './pages/MyPerformance';
import Notifications from './pages/Notifications';
import Announcements from './pages/Announcements';
import Directory from './pages/Directory';

// Management
import Employees from './pages/Employees';
import EmployeeNew from './pages/EmployeeNew';
import EmployeeDetail from './pages/EmployeeDetail';
import Departments from './pages/Departments';
import AttendanceTeam from './pages/AttendanceTeam';
import LeaveApprovals from './pages/LeaveApprovals';
import Payroll from './pages/Payroll';
import Shifts from './pages/Shifts';
import Performance from './pages/Performance';
import PerformanceNew from './pages/PerformanceNew';
import Reports from './pages/Reports';
import AdminUsers from './pages/AdminUsers';

const MANAGER_ROLES = ['admin', 'hr', 'manager'];
const HR_ROLES = ['admin', 'hr'];

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Core */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/profile"
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
          />

          {/* Self-service */}
          <Route
            path="/attendance"
            element={<ProtectedRoute><Attendance /></ProtectedRoute>}
          />
          <Route
            path="/leave"
            element={<ProtectedRoute><Leave /></ProtectedRoute>}
          />
          <Route
            path="/payroll/me"
            element={<ProtectedRoute><MyPayroll /></ProtectedRoute>}
          />
          <Route
            path="/performance/me"
            element={<ProtectedRoute><MyPerformance /></ProtectedRoute>}
          />
          <Route
            path="/notifications"
            element={<ProtectedRoute><Notifications /></ProtectedRoute>}
          />
          <Route
            path="/announcements"
            element={<ProtectedRoute><Announcements /></ProtectedRoute>}
          />
          <Route
            path="/directory"
            element={<ProtectedRoute><Directory /></ProtectedRoute>}
          />

          {/* Management (HR / Manager / Admin) */}
          <Route
            path="/employees"
            element={<RoleRoute roles={MANAGER_ROLES}><Employees /></RoleRoute>}
          />
          <Route
            path="/employees/new"
            element={<RoleRoute roles={HR_ROLES}><EmployeeNew /></RoleRoute>}
          />
          <Route
            path="/employees/:id"
            element={<RoleRoute roles={MANAGER_ROLES}><EmployeeDetail /></RoleRoute>}
          />
          <Route
            path="/departments"
            element={<RoleRoute roles={MANAGER_ROLES}><Departments /></RoleRoute>}
          />
          <Route
            path="/attendance/team"
            element={<RoleRoute roles={MANAGER_ROLES}><AttendanceTeam /></RoleRoute>}
          />
          <Route
            path="/leave/approvals"
            element={<RoleRoute roles={MANAGER_ROLES}><LeaveApprovals /></RoleRoute>}
          />
          <Route
            path="/payroll"
            element={<RoleRoute roles={HR_ROLES}><Payroll /></RoleRoute>}
          />
          <Route
            path="/shifts"
            element={<RoleRoute roles={MANAGER_ROLES}><Shifts /></RoleRoute>}
          />
          <Route
            path="/performance"
            element={<RoleRoute roles={MANAGER_ROLES}><Performance /></RoleRoute>}
          />
          <Route
            path="/performance/new"
            element={<RoleRoute roles={MANAGER_ROLES}><PerformanceNew /></RoleRoute>}
          />
          <Route
            path="/reports"
            element={<RoleRoute roles={MANAGER_ROLES}><Reports /></RoleRoute>}
          />

          {/* Admin only */}
          <Route
            path="/admin/users"
            element={<RoleRoute roles={['admin']}><AdminUsers /></RoleRoute>}
          />

          {/* Public homepage */}
          <Route path="/" element={<Landing />} />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
