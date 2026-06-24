/**
 * Contexto de autenticação
 * Gerencia estado do usuário logado, login e logout
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('wr_token');
    const usuarioSalvo = localStorage.getItem('wr_user');

    if (token && usuarioSalvo) {
      try {
        setUsuario(JSON.parse(usuarioSalvo));
        api.get('/auth/me')
          .then(data => {
            setUsuario(data.usuario);
            localStorage.setItem('wr_user', JSON.stringify(data.usuario));
          })
          .catch(() => logout())
          .finally(() => setCarregando(false));
      } catch {
        logout();
        setCarregando(false);
      }
    } else {
      setCarregando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email, senha) => {
    const data = await api.post('/auth/login', { email, password: senha });
    localStorage.setItem('wr_token', data.token);
    localStorage.setItem('wr_user', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('wr_token');
    localStorage.removeItem('wr_user');
    setUsuario(null);
  }, []);

  const isAdmin = usuario?.role === 'admin';

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
