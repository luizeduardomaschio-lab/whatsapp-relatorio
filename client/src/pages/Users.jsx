import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, ShieldCheck, Eye } from 'lucide-react';
import { api, formatarDataHora } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';

export default function Users() {
  const { usuario: usuarioLogado } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [salvando, setSalvando] = useState(false);

  function carregar() {
    setCarregando(true);
    api.get('/users')
      .then(data => setUsuarios(data.usuarios))
      .catch(err => setErro(err.message))
      .finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, []);

  async function handleCriar(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await api.post('/users', form);
      setForm({ name: '', email: '', password: '', role: 'viewer' });
      setMostrarForm(false);
      carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleRemover(id) {
    if (!confirm('Remover este usuário?')) return;
    try {
      await api.delete(`/users/${id}`);
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Usuários</h1>
          <p className="text-sm text-wa-text-secondary">Quem pode acessar o painel de relatórios.</p>
        </div>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="btn-green flex items-center gap-1 px-4 py-2 text-sm"
        >
          <Plus size={16} /> Novo usuário
        </button>
      </div>

      {erro && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {erro}
        </p>
      )}

      {mostrarForm && (
        <form onSubmit={handleCriar} className="mb-6 p-4 rounded-xl bg-wa-card border border-wa-border space-y-3 animate-slide-up">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text" placeholder="Nome" required
              className="input-dark"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <input
              type="email" placeholder="E-mail" required
              className="input-dark"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
            <input
              type="password" placeholder="Senha" required
              className="input-dark"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
            <select
              className="input-dark"
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            >
              <option value="viewer">Visualizador</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <button type="submit" disabled={salvando} className="btn-green px-4 py-2 text-sm flex items-center gap-2">
            {salvando && <Loader2 size={14} className="animate-spin" />}
            Salvar usuário
          </button>
        </form>
      )}

      {carregando ? (
        <div className="flex items-center gap-2 text-wa-text-secondary">
          <Loader2 className="animate-spin" size={18} /> Carregando...
        </div>
      ) : (
        <div className="space-y-2">
          {usuarios.map(u => (
            <div key={u.id} className="flex items-center justify-between p-4 rounded-xl bg-wa-card border border-wa-border">
              <div className="flex items-center gap-3">
                {u.role === 'admin' ? <ShieldCheck className="text-wa-green" size={18} /> : <Eye className="text-wa-text-secondary" size={18} />}
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-wa-text-secondary">{u.email} · {u.role === 'admin' ? 'Administrador' : 'Visualizador'}</p>
                  <p className="text-xs text-wa-text-muted">Último login: {u.lastLogin ? formatarDataHora(u.lastLogin) : 'nunca'}</p>
                </div>
              </div>
              {u.id !== usuarioLogado.id && (
                <button onClick={() => handleRemover(u.id)} className="text-wa-text-secondary hover:text-red-400 transition-colors">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
