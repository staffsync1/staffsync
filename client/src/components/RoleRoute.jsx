import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

/**
 * Restricts a route to specific roles.
 * Usage: <RoleRoute roles={['admin', 'hr']}><Page /></RoleRoute>
 */
const RoleRoute = ({ children, roles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900">
        <Loader />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-900 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Access Denied</h1>
        <p className="text-slate-400 mb-1">Your role (<span className="text-indigo-400 font-semibold">{user.role}</span>) doesn't have permission to view this page.</p>
        <p className="text-slate-500 text-sm mb-6">Required role: {roles.join(' or ')}</p>
        <a
          href="/dashboard"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Back to Dashboard
        </a>
      </div>
    );
  }

  return children;
};

export default RoleRoute;
