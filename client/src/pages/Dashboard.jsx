import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MessageSquare, Users as UsersIcon, ChevronRight, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { api, formatarData } from '../utils/api';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [relatorios, setRelatorios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [gerando, setGerando] = useState(false);

  function carregar() {
    return api.get('/reports')
      .then(data => setRelatorios(data.relatorios))
      .catch(err => setErro(err.message))
      .finally(() => setCarregando(false));
  }

  useEffect(() => { carregar(); }, []);

  async function gerarHoje() {
    setErro(''); setMsg(''); setGerando(true);
    try {
      const r = await api.post('/reports/generate', {});
      setMsg(r.message || 'Geração iniciada.');
      // recarrega a lista algumas vezes enquanto o n8n processa
      let tentativas = 0;
      const intervalo = setInterval(async () => {
        tentativas++;
        await carregar();
        if (tentativas >= 8) clearInterval(intervalo);
      }, 8000);
    } catch (err) {
      setErro(err.message);
    } finally {
      setGerando(false);
    }
  }

  async function apagar(date, e) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Apagar este relatório? Esta ação não pode ser desfeita.')) return;
    try {
      await api.delete(`/reports/${date}`);
      setRelatorios(prev => prev.filter(r => r.date !== date));
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <Layout>
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold mb-1">Histórico de Relatórios</h1>
          <p className="text-sm text-wa-text-secondary">
            Relatórios diários gerados a partir das conversas do WhatsApp.
          </p>
        </div>
        <button
          onClick={gerarHoje}
          disabled={gerando}
          className="btn-green flex items-center gap-2 px-4 py-2 text-sm shrink-0"
        >
          {gerando ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Gerar relatório de hoje
        </button>
      </div>

      {msg && (
        <p className="text-sm text-wa-green bg-wa-hover border border-wa-border rounded-lg px-3 py-2 mb-4">
          {msg}
        </p>
      )}
      {erro && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {erro}
        </p>
      )}

      {carregando && (
        <div className="flex items-center gap-2 text-wa-text-secondary">
          <Loader2 className="animate-spin" size={18} />
          Carregando relatórios...
        </div>
      )}

      {!carregando && relatorios.length === 0 && (
        <div className="text-center py-16 text-wa-text-secondary">
          <Calendar className="mx-auto mb-3 opacity-40" size={40} />
          <p>Nenhum relatório ainda.</p>
          <p className="text-sm mt-1">
            Clique em "Gerar relatório de hoje" ou aguarde o envio automático do n8n.
          </p>
        </div>
      )}

      <div className="space-y-2">
        {relatorios.map(rel => (
          <Link
            key={rel.date}
            to={`/relatorio/${rel.date}`}
            className="flex items-center justify-between p-4 rounded-xl bg-wa-card border border-wa-border hover:border-wa-border-strong hover:bg-wa-card-hover transition-colors animate-slide-up"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-wa-hover flex items-center justify-center">
                <Calendar className="text-wa-green" size={18} />
              </div>
              <div>
                <p className="font-medium capitalize">{formatarData(rel.date)}</p>
                <div className="flex items-center gap-4 text-xs text-wa-text-secondary mt-1">
                  <span className="flex items-center gap-1">
                    <UsersIcon size={12} /> {rel.contactCount} contatos
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={12} /> {rel.totalMessages} mensagens
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => apagar(rel.date, e)}
                title="Apagar relatório"
                className="text-wa-text-secondary hover:text-red-400 transition-colors p-1"
              >
                <Trash2 size={16} />
              </button>
              <ChevronRight className="text-wa-text-secondary" size={18} />
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
