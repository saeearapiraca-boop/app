import { useState, useEffect } from "react";
import { OcorrenciaService } from "../services/ocorrenciaService";
import "./ComentariosDrawer.css";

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

function getIniciais(nome = "Cidadão") {
  const partes = nome.trim().split(" ").filter(Boolean);
  if (partes.length === 0) return "C";
  if (partes.length === 1) return partes[0][0].toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export default function ComentariosDrawer({ ocorrenciaId, onClose }) {
  const [comentarios, setComentarios] = useState([]);
  const [novoTexto, setNovoTexto] = useState("");
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await OcorrenciaService.listarComentarios(ocorrenciaId);
        setComentarios(Array.isArray(dados) ? dados : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [ocorrenciaId]);

  const handleEnviar = async (e) => {
    e.preventDefault();
    if (!novoTexto.trim() || enviando) return;

    setEnviando(true);
    setErro(null);
    try {
      await OcorrenciaService.adicionarComentario(ocorrenciaId, novoTexto.trim());
      setNovoTexto("");
      const dados = await OcorrenciaService.listarComentarios(ocorrenciaId);
      setComentarios(Array.isArray(dados) ? dados : []);
    } catch (err) {
      console.error(err);
      setErro("Não foi possível enviar seu comentário. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-drag-handle" />

        <div className="drawer-header">
          <div className="drawer-header-title">
            <h3>Comentários</h3>
            {!loading && (
              <span className="drawer-count-badge">{comentarios.length}</span>
            )}
          </div>
          <button
            className="close-btn"
            onClick={onClose}
            aria-label="Fechar comentários"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="drawer-list">
          {loading ? (
            <div className="comentarios-empty">
              <div className="comentarios-spinner" />
              <p>Carregando comentários...</p>
            </div>
          ) : comentarios.length === 0 ? (
            <div className="comentarios-empty">
              <div className="comentarios-empty-icon">
                <i className="bi bi-chat-dots"></i>
              </div>
              <strong>Nenhum comentário ainda</strong>
              <p>Compartilhe informações adicionais ou atualizações sobre este local.</p>
            </div>
          ) : (
            comentarios.map((c) => {
              const autor = c.nome_usuario || c.autor || "Cidadão";
              return (
                <div key={c.id} className="comentario-item">
                  <div className="comentario-avatar">{getIniciais(autor)}</div>

                  <div className="comentario-bubble">
                    <div className="comentario-topo">
                      <span className="comentario-autor">{autor}</span>
                      <span className="comentario-data">
                        {formatarTempoRelativo(c.created_at)}
                      </span>
                    </div>
                    <p className="comentario-texto">{c.texto}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {erro && <p className="erro-msg">{erro}</p>}

        <form onSubmit={handleEnviar} className="drawer-form">
          <input
            type="text"
            placeholder="Escreva um comentário..."
            value={novoTexto}
            onChange={(e) => setNovoTexto(e.target.value)}
            disabled={enviando}
            required
          />
          <button
            type="submit"
            disabled={enviando || !novoTexto.trim()}
            aria-label="Enviar comentário"
          >
            {enviando ? (
              <i className="bi bi-hourglass-split"></i>
            ) : (
              <i className="bi bi-send-fill"></i>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}