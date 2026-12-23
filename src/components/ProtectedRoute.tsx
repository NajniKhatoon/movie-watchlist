import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isSessionValid } from '../services/authService';
import { useAuthStore } from '../store/authStore';

/** Redirects to /login unless there is a valid, unexpired session. */
export default function ProtectedRoute() {
  const session = useAuthStore((s) => s.session);
  const location = useLocation();

  if (!isSessionValid(session)) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
