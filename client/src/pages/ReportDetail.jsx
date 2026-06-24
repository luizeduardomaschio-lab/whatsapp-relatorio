import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users as UsersIcon, MessageSquare, Loader2 } from 'lucide-react';
import { api, formatarData, formatarDataHora } from '../utils/api';
import Layout from '../components/Layout';

export default function ReportDetail() {
  const { date } = useParams();
  const [relatorio, setRelatorio] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    setCarregando(true);
    api.get(`/reports/${date}`)
      .then(data => setRelatorio(data.relatorio))
      .catch(err => setErro(err.message))
      .finally(() => setCarregando(false));
  }, [date]);

  return (
    <Layout>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-wa-text-secondary hover:text-wa-green mb-4 transition-colors"
      >
        <ArrowLeft size={16} />
        Voltar para o histórico
      </Link>

      {carregando && (
        <div className="flex items-center gap-2 text-wa-text-secondary">
          <Loader2 className="animate-spin" size={18} />
          Carregando relatório...
        </div>
      )}

      {erro && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {erro}
        </p>
      )}

      {relatorio && (
        <div className="animate-fade-in">
          <h1 className="text-xl font-semibold capitalize">{formatarData(relatorio.date)}</h1>
          <div className="flex items-center gap-4 text-sm text-wa-text-secondary mt-2 mb-6">
            <span className="flex items-center gap-1">
              <UsersIcon size={14} /> {relatorio.contactCount} contatos
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare size={14} /> {relatorio.totalMessages} mensagens
            </span>
            <span>Gerado em {formatarDataHora(relatorio.createdAt)}</span>
          </div>

          <div className="rounded-xl bg-wa-card border border-wa-border p-6">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-wa-text">
              {relatorio.reportText}
            </pre>
          </div>
        </div>
      )}
    </Layout>
  );
}
