import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function AdminRoute({ children }) {
  const { isAdmin } = useApp();
  const location = useLocation();

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname, restricted: true }} />;
  }

  return children;
}
