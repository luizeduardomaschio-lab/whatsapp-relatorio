/**
 * Renderizador leve de Markdown (sem dependências externas)
 * Suporta: títulos (#, ##, ###), negrito (**), listas (* / -) com aninhamento,
 * e parágrafos. Seguro contra XSS (não usa dangerouslySetInnerHTML).
 */

// Converte um trecho com **negrito** em elementos React
function renderInline(text, keyPrefix) {
  const partes = [];
  const regex = /\*\*(.+?)\*\*/g;
  let ultimo = 0;
  let m;
  let i = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > ultimo) partes.push(text.slice(ultimo, m.index));
    partes.push(<strong key={`${keyPrefix}-b-${i++}`} className="text-wa-text font-semibold">{m[1]}</strong>);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < text.length) partes.push(text.slice(ultimo));
  return partes;
}

export default function Markdown({ children }) {
  const texto = (children || '').replace(/\r/g, '');
  const linhas = texto.split('\n');

  const blocos = [];
  let listaAtual = null; // acumula itens de lista

  const fecharLista = () => {
    if (listaAtual) {
      blocos.push(
        <ul key={`ul-${blocos.length}`} className="my-2 space-y-1">
          {listaAtual}
        </ul>
      );
      listaAtual = null;
    }
  };

  linhas.forEach((linha, idx) => {
    const semEspaco = linha.trim();

    // linha em branco
    if (semEspaco === '') {
      fecharLista();
      return;
    }

    // títulos
    const h = semEspaco.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      fecharLista();
      const nivel = h[1].length;
      const conteudo = renderInline(h[2], `h-${idx}`);
      if (nivel <= 1) {
        blocos.push(<h1 key={idx} className="text-lg font-bold text-wa-green mt-5 mb-2">{conteudo}</h1>);
      } else if (nivel === 2) {
        blocos.push(<h2 key={idx} className="text-base font-bold text-wa-text mt-5 mb-2 pb-1 border-b border-wa-border">{conteudo}</h2>);
      } else {
        blocos.push(<h3 key={idx} className="text-sm font-semibold text-wa-green mt-4 mb-1">{conteudo}</h3>);
      }
      return;
    }

    // itens de lista (com aninhamento por indentação)
    const li = linha.match(/^(\s*)[*-]\s+(.*)$/);
    if (li) {
      if (!listaAtual) listaAtual = [];
      const indent = li[1].replace(/\t/g, '  ').length;
      const nested = indent >= 2;
      listaAtual.push(
        <li
          key={idx}
          className={`text-sm leading-relaxed text-wa-text-secondary flex gap-2 ${nested ? 'ml-5' : ''}`}
        >
          <span className="text-wa-green mt-0.5 select-none">•</span>
          <span>{renderInline(li[2], `li-${idx}`)}</span>
        </li>
      );
      return;
    }

    // parágrafo normal
    fecharLista();
    blocos.push(
      <p key={idx} className="text-sm leading-relaxed text-wa-text-secondary my-1">
        {renderInline(semEspaco, `p-${idx}`)}
      </p>
    );
  });

  fecharLista();

  return <div>{blocos}</div>;
}
