import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, LogOut, Users, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Layout({ children }) {
  const { usuario, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const linkClass = (path) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
      location.pathname.startsWith(path)
        ? 'bg-wa-hover text-wa-green'
        : 'text-wa-text-secondary hover:text-wa-text hover:bg-wa-hover'
    }`;

  return (
    <div className="min-h-screen bg-wa-dark text-wa-text">
      <header className="border-b border-wa-border bg-wa-card">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="text-wa-green" size={22} />
            <span className="font-semibold">Painel de Relatórios</span>
          </div>

          <nav className="flex items-center gap-1">
            <Link to="/dashboard" className={linkClass('/dashboard')}>
              <LayoutDashboard size={16} />
              Relatórios
            </Link>
            {isAdmin && (
              <Link to="/usuarios" className={linkClass('/usuarios')}>
                <Users size={16} />
                Usuários
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-wa-text-secondary hidden sm:inline">{usuario?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm text-wa-text-secondary hover:text-wa-green transition-colors"
            >
              <LogOut size={16} />
              Saída
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
