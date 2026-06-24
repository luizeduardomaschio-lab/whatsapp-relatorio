import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { usuario, carregando, isAdmin } = useAuth();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-wa-dark text-wa-text-secondary">
        Carregando...
      </div>
    );
  }

  if (!usuario) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;

  return children;
}
