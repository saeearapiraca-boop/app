import { useState, useEffect } from "react";
import { NotificacaoService } from "../services/notificacaoService";
import "./NotificacoesDrawer.css";

function formatarTempoRelativo(valor) {
  const data = new Date(valor);
  const diffSeg = Math.floor((Date.now() - data.getTime()) / 1000);

  if (diffSeg < 60) return "Agora mesmo";
  const diffMin = Math.floor(diffSeg / 60);
  if (diffMin < 60) return `Há ${diffMin} min`;
  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `Há ${diffHoras}h`;

  return data.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Detecta o status mencionado na mensagem para aplicar cor e ícone específicos
function getEstiloNotificacao(mensagem = "") {
  const texto = mensagem.toLowerCase();
  if (texto.includes("resolvido")) {
    return { icone: "bi-check-circle-fill", classe: "resolvido", titulo: "Ocorrência resolvida" };
  }
  if (texto.includes("análise") || texto.includes("analise")) {
    return { icone: "bi-hourglass-split", classe: "analise", titulo: "Em análise pela equipe" };
  }
  return { icone: "bi-bell-fill", classe: "padrao", titulo: "Atualização de status" };
}

export default function NotificacoesDrawer({ onClose, onMudanca, onSessaoExpirada }) {
  const [notificacoes, setNotificacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await NotificacaoService.listar();
        setNotificacoes(dados);
      } catch (err) {
        if (err.sessaoExpirada) {
          onSessaoExpirada?.();
          return;
        }
        console.error(err);
        setErro("Não foi possível carregar suas notificações.");
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [onSessaoExpirada]);

  const handleMarcarLida = async (notificacao) => {
    if (notificacao.lida) return;

    setNotificacoes((atuais) =>
      atuais.map((n) => (n.id === notificacao.id ? { ...n, lida: true } : n))
    );

    try {
      await NotificacaoService.marcarComoLida(notificacao.id);
      onMudanca?.();
    } catch (err) {
      if (err.sessaoExpirada) {
        onSessaoExpirada?.();
        return;
      }
      setNotificacoes((atuais) =>
        atuais.map((n) => (n.id === notificacao.id ? { ...n, lida: false } : n))
      );
      setErro("Erro ao atualizar notificação.");
    }
  };

  const handleMarcarTodasLidas = async () => {
    const naoLidas = notificacoes.filter((n) => !n.lida);
    if (naoLidas.length === 0) return;

    setNotificacoes((atuais) => atuais.map((n) => ({ ...n, lida: true })));

    try {
      await Promise.all(naoLidas.map((n) => NotificacaoService.marcarComoLida(n.id)));
      onMudanca?.();
    } catch (err) {
      console.error(err);
    }
  };

  const temNaoLidas = notificacoes.some((n) => !n.lida);

  return (
    <div className="notif-overlay" onClick={onClose}>
      <div className="notif-content" onClick={(e) => e.stopPropagation()}>
        <div className="notif-drag-handle" />

        <div className="notif-header">
          <div className="notif-header-left">
            <h3>Notificações</h3>
            {temNaoLidas && (
              <span className="notif-count-pill">
                {notificacoes.filter((n) => !n.lida).length} nova(s)
              </span>
            )}
          </div>

          <div className="notif-header-actions">
            {temNaoLidas && (
              <button
                type="button"
                className="notif-mark-all"
                onClick={handleMarcarTodasLidas}
              >
                Ler todas
              </button>
            )}
            <button
              className="notif-close"
              onClick={onClose}
              aria-label="Fechar notificações"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <div className="notif-list">
          {loading ? (
            <div className="notif-empty">
              <div className="notif-spinner" />
              <p>Buscando atualizações...</p>
            </div>
          ) : notificacoes.length === 0 ? (
            <div className="notif-empty">
              <div className="notif-empty-icon">
                <i className="bi bi-bell-slash"></i>
              </div>
              <strong>Tudo tranquilo por aqui</strong>
              <p>
                Quando o status de uma denúncia sua for atualizado, você verá o aviso aqui.
              </p>
            </div>
          ) : (
            notificacoes.map((n) => {
              const estilo = getEstiloNotificacao(n.mensagem);
              return (
                <button
                  key={n.id}
                  type="button"
                  className={`notif-item ${!n.lida ? "nao-lida" : ""}`}
                  onClick={() => handleMarcarLida(n)}
                >
                  <div className={`notif-icon-circle ${estilo.classe}`}>
                    <i className={`bi ${estilo.icone}`}></i>
                  </div>

                  <div className="notif-corpo">
                    <div className="notif-topo-linha">
                      <span className="notif-titulo">{estilo.titulo}</span>
                      <span className="notif-data">{formatarTempoRelativo(n.created_at)}</span>
                    </div>
                    <p className="notif-mensagem">{n.mensagem}</p>
                  </div>

                  {!n.lida && <span className="notif-ponto" title="Não lida" />}
                </button>
              );
            })
          )}
        </div>

        {erro && <p className="notif-erro">{erro}</p>}
      </div>
    </div>
  );
}