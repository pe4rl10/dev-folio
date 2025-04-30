import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context';
import Loading from './Loading';

const ProtectedRoute = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <Loading />
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  return <Outlet />;
};

export default ProtectedRoute; 