import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MessageSquare, Users as UsersIcon, ChevronRight, Loader2 } from 'lucide-react';
import { api, formatarData } from '../utils/api';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [relatorios, setRelatorios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api.get('/reports')
      .then(data => setRelatorios(data.relatorios))
      .catch(err => setErro(err.message))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <Layout>
      <h1 className="text-xl font-semibold mb-1">Histórico de Relatórios</h1>
      <p className="text-sm text-wa-text-secondary mb-6">
        Relatórios diários gerados automaticamente a partir das conversas do WhatsApp.
      </p>

      {carregando && (
        <div className="flex items-center gap-2 text-wa-text-secondary">
          <Loader2 className="animate-spin" size={18} />
          Carregando relatórios...
        </div>
      )}

      {erro && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {erro}
        </p>
      )}

      {!carregando && !erro && relatorios.length === 0 && (
        <div className="text-center py-16 text-wa-text-secondary">
          <Calendar className="mx-auto mb-3 opacity-40" size={40} />
          <p>Nenhum relatório recebido ainda.</p>
          <p className="text-sm mt-1">
            Assim que o workflow do n8n enviar o primeiro relatório, ele aparecerá aqui.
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
            <ChevronRight className="text-wa-text-secondary" size={18} />
          </Link>
        ))}
      </div>
    </Layout>
  );
}
