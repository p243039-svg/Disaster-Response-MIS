import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // Role-based dashboard mapping
    const dashboardMap = {
      'Admin': '/admin/dashboard',
      'EmergencyOperator': '/operator/dashboard',
      'FinanceOfficer': '/finance',
      'WarehouseManager': '/warehouse',
      'FieldOfficer': '/teams',
      'Citizen': '/citizen/dashboard'
    };
    const target = dashboardMap[user.role] || '/';
    return <Navigate to={target} state={{ unauthorized: true, from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
