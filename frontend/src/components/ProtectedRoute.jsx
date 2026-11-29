import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shows the page only for logged users. Others are sent to /login.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="page-loading">Loading...</p>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
