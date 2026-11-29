import "./HomePage.css";
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../src/components/BottomNav";
import UserService from "../src/services/userService";
import SinoNotificacoes from "../src/components/SinoNotificacoes";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

const CENTER_ARAPIRACA = [-9.7549, -36.6611];

const BAIRROS_DESTAQUE = [
  {
    id: "primavera",
    nome: "Bairro Primavera",
    status: "Não resolvido",
    statusClasse: "pendente",
    descricao:
      "O Bairro Primavera enfrenta graves problemas de infraestrutura e saúde pública. Moradores relatam constante falta de água e vias tomadas por buracos. Além disso, o descarte irregular de lixo e focos de água parada em terrenos baldios têm gerado grande preocupação com a proliferação de mosquitos da dengue.",
    fotos: 178,
    relatos: 35,
    imagem: "/bairro-primavera.webp",
    gradiente: "linear-gradient(135deg, #1e3a8a, #16a34a)",
  },
  {
    id: "centro",
    nome: "Centro",
    status: "Em análise",
    statusClasse: "analise",
    descricao:
      "A região central concentra alto fluxo de pedestres e veículos, apresentando pontos críticos de acúmulo de resíduos sólidos fora do horário de coleta, bocas de lobo obstruídas e calçadas danificadas próximas às áreas comerciais.",
    fotos: 214,
    relatos: 49,
    imagem: "/bairro-centro.webp",
    gradiente: "linear-gradient(135deg, #1d4ed8, #0284c7)",
  },
  {
    id: "brasilia",
    nome: "Bairro Brasília",
    status: "Não resolvido",
    statusClasse: "pendente",
    descricao:
      "Moradores do Bairro Brasília apontam vazamentos recorrentes na rede de abastecimento, trechos sem pavimentação adequada e descarte de entulhos em esquinas residenciais, dificultando a mobilidade e a drenagem em dias de chuva.",
    fotos: 132,
    relatos: 28,
    imagem: "/bairro-brasilia.webp",
    gradiente: "linear-gradient(135deg, #15803d, #0d9488)",
  },
  {
    id: "canafistula",
    nome: "Canafístula",
    status: "Em análise",
    statusClasse: "analise",
    descricao:
      "Com o rápido crescimento habitacional, a comunidade de Canafístula relata necessidade de ampliação na iluminação pública, manutenção de vias de acesso e fiscalização contra queimadas urbanas e descarte irregular em áreas verdes.",
    fotos: 96,
    relatos: 21,
    imagem: "/bairro-canafistula.webp",
    gradiente: "linear-gradient(135deg, #0f766e, #2563eb)",
  },
  {
    id: "cacimbas",
    nome: "Bairro Cacimbas",
    status: "Não resolvido",
    statusClasse: "pendente",
    descricao:
      "Relatos frequentes no Bairro Cacimbas destacam falhas no escoamento pluvial, acúmulo de água parada em vias secundárias e pontos de lixo exposto que demandam limpeza urbana contínua e ações preventivas.",
    fotos: 114,
    relatos: 19,
    imagem: "/bairro-cacimbas.webp",
    gradiente: "linear-gradient(135deg, #1e40af, #15803d)",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const [ocorrencias, setOcorrencias] = useState([]);
  const [setLoading] = useState(true);

  // Estados do carrossel de bairros
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const carrosselRef = useRef(null);

  useEffect(() => {
    const fetchOcorrencias = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
        const token = UserService.getToken();

        const response = await fetch(`${baseUrl}/api/v1/ocorrencias/`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (response.ok) {
          const data = await response.json();
          const validos = data.filter(
            (item) => item.latitude !== null && item.longitude !== null
          );
          setOcorrencias(validos);
        }
      } catch (error) {
        console.error("Erro ao carregar ocorrências para o mapa da home:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOcorrencias();
  }, []);

  const irParaSlide = useCallback((novoIndice) => {
    setIndiceAtivo(novoIndice);
    const container = carrosselRef.current;
    if (!container) return;

    const card = container.children[novoIndice];
    if (card) {
      container.scrollTo({
        left: card.offsetLeft - container.offsetLeft,
        behavior: "smooth",
      });
    }
  }, []);

  // Rolagem automática do carrossel a cada 4.5s
  useEffect(() => {
    if (pausado) return;

    const intervalo = setInterval(() => {
      irParaSlide((indiceAtivo + 1) % BAIRROS_DESTAQUE.length);
    }, 4500);

    return () => clearInterval(intervalo);
  }, [indiceAtivo, pausado, irParaSlide]);

  // Atualiza a bolinha ativa se o usuário arrastar manualmente no celular
  const handleScrollCarrossel = () => {
    const container = carrosselRef.current;
    if (!container) return;

    const larguraCard = container.offsetWidth;
    if (larguraCard === 0) return;

    const novoIndice = Math.round(container.scrollLeft / larguraCard);
    if (
      novoIndice !== indiceAtivo &&
      novoIndice >= 0 &&
      novoIndice < BAIRROS_DESTAQUE.length
    ) {
      setIndiceAtivo(novoIndice);
    }
  };

  return (
    <div className="home-page">
      <BottomNav />

      {/* HEADER */}
      <header className="home-header">
        <button
          className="menu-btn"
          onClick={() => navigate("/denuncias")}
          title="Nova denúncia"
          aria-label="Fazer nova denúncia"
        >
          <i className="bi bi-plus-lg"></i>
        </button>

        <img src="/logoSAEE.png" alt="Logo" className="logo" />

        <div className="header-acoes">
          <SinoNotificacoes />

          <img
            src="/user.png"
            alt="Usuário"
            className="user-avatar"
          />
        </div>
      </header>

      {/* PESQUISA */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Pesquisar problemas..."
        />
        <button>
          <i className="bi bi-search"></i>
        </button>
      </div>

      {/* MAPA */}
      <section className="map-section">
        <button
          className="btn-expand-map"
          onClick={() => navigate("/mapa")}
          title="Ver mapa em tela cheia"
        >
          <i className="bi bi-arrows-fullscreen"></i>
        </button>

        <MapContainer
          center={CENTER_ARAPIRACA}
          zoom={13}
          scrollWheelZoom={true}
          className="map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {ocorrencias.map((item) => (
            <Marker
              key={item.id}
              position={[item.latitude, item.longitude]}
            >
              <Popup>
                <strong>{item.tipo.toUpperCase()}</strong>
                <br />
                {item.localizacao}
                <br />
                <small>{item.descricao}</small>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </section>

      {/* PROBLEMAS EM DESTAQUE (CARROSSEL) */}
      <section
        className="section"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onTouchStart={() => setPausado(true)}
        onTouchEnd={() => setPausado(false)}
      >
        <div className="section-header">
          <h3>Problemas em destaque</h3>
          <span onClick={() => navigate("/mapa")} style={{ cursor: "pointer" }}>
            ver todos
          </span>
        </div>

        <div className="carrossel-wrapper">
          <div
            className="carrossel-track"
            ref={carrosselRef}
            onScroll={handleScrollCarrossel}
          >
            {BAIRROS_DESTAQUE.map((bairro) => (
              <div key={bairro.id} className="problem-card carrossel-slide">
                <div
                  className="problem-image"
                  style={{
                    backgroundImage: `url("${bairro.imagem}"), ${bairro.gradiente}`,
                  }}
                >
                  <span className="bairro-tag">
                    <i className="bi bi-geo-alt-fill"></i> Arapiraca - AL
                  </span>
                </div>

                <div className="problem-content">
                  <div className="problem-header">
                    <h3>{bairro.nome}</h3>
                    <span className={`status-badge ${bairro.statusClasse}`}>
                      {bairro.status}
                    </span>
                  </div>

                  <p className="descricao">{bairro.descricao}</p>

                  <div className="problem-footer">
                    <div className="stats">
                      <i className="bi bi-camera-fill"></i>
                      <span>{bairro.fotos} fotos</span>
                      <i className="bi bi-chat-left-dots-fill"></i>
                      <span>{bairro.relatos} relatos</span>
                    </div>

                    <button onClick={() => navigate("/mapa")}>Explorar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Controles inferiores (indicadores + setas) */}
          <div className="carrossel-controles">
            <div className="carrossel-dots">
              {BAIRROS_DESTAQUE.map((bairro, idx) => (
                <button
                  key={bairro.id}
                  type="button"
                  aria-label={`Ver ${bairro.nome}`}
                  className={`carrossel-dot ${idx === indiceAtivo ? "ativo" : ""}`}
                  onClick={() => irParaSlide(idx)}
                />
              ))}
            </div>

            <div className="carrossel-setas">
              <button
                type="button"
                aria-label="Bairro anterior"
                onClick={() =>
                  irParaSlide(
                    (indiceAtivo - 1 + BAIRROS_DESTAQUE.length) %
                      BAIRROS_DESTAQUE.length
                  )
                }
              >
                <i className="bi bi-chevron-left"></i>
              </button>
              <button
                type="button"
                aria-label="Próximo bairro"
                onClick={() =>
                  irParaSlide((indiceAtivo + 1) % BAIRROS_DESTAQUE.length)
                }
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATIVO */}
      <section className="section">
        <div className="section-header">
          <h3>Conteúdo educativo</h3>
          <span onClick={() => navigate("/aprender")} style={{ cursor: "pointer" }}>
            ver mais
          </span>
        </div>

        <div className="education-grid">
          <div className="education-card">
            <div className="education-image"></div>
            <div className="education-content">
              <h3>Descarte de Lixo</h3>
              <p>Aprenda a separar o lixo corretamente e descubra os dias da coleta seletiva no seu bairro.</p>
              <span>Ler mais</span>
            </div>
          </div>

          <div className="education-card">
            <div className="education-image2"></div>
            <div className="education-content">
              <h3>Água Parada</h3>
              <p>Saiba como vistoriar seu quintal e evitar o acúmulo de água em vasos e garrafas.</p>
              <span>Ler mais</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}