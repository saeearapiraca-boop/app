import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserService from "../src/services/userService";
import "./EditProfilePage.css";

export default function EditProfilePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [formData, setFormData] = useState({
    nome_completo: "",
    data_nascimento: "",
    sexo: "Masculino",
    email: "",
    senha: "",
  });

  const baseUrl = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

  useEffect(() => {
    async function carregarPerfil() {
      try {
        // 1. Puxa os dados salvos no login (localStorage) se existirem
        const localUser =
          typeof UserService.getUser === "function"
            ? UserService.getUser()
            : JSON.parse(localStorage.getItem("user") || "null");

        if (localUser) {
          setFormData((prev) => ({
            ...prev,
            nome_completo: localUser.nome_completo || "",
            data_nascimento: localUser.data_nascimento
              ? String(localUser.data_nascimento).slice(0, 10)
              : "",
            sexo: localUser.sexo || "Masculino",
            email: localUser.email || "",
          }));
        }

        // 2. Busca os dados atualizados direto da API (GET /api/v1/usuarios/me)
        const token = UserService.getToken();
        if (token) {
          const res = await fetch(`${baseUrl}/api/v1/usuarios/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.ok) {
            const userApi = await res.json();
            setFormData((prev) => ({
              ...prev,
              nome_completo: userApi.nome_completo || prev.nome_completo,
              data_nascimento: userApi.data_nascimento
                ? String(userApi.data_nascimento).slice(0, 10)
                : prev.data_nascimento,
              sexo: userApi.sexo || prev.sexo,
              email: userApi.email || prev.email,
            }));
          }
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
      } finally {
        setLoading(false);
      }
    }

    carregarPerfil();
  }, [baseUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSalvando(true);

    try {
      const token = UserService.getToken();
      const payload = {
        nome_completo: formData.nome_completo,
        data_nascimento: formData.data_nascimento || null,
        sexo: formData.sexo,
        email: formData.email,
        ...(formData.senha ? { senha: formData.senha } : {}),
      };

      const res = await fetch(`${baseUrl}/api/v1/usuarios/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.detail ||
            "Endpoint de atualização ainda não disponível no servidor."
        );
      }

      const usuarioAtualizado = await res.json();
      localStorage.setItem("user", JSON.stringify(usuarioAtualizado));

      alert("Perfil atualizado com sucesso!");
      navigate(-1);
    } catch (err) {
      alert(err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="edit-profile-page">
      <div className="edit-top">
        <span className="back" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left"></i>
        </span>

        <h2>Editar Perfil</h2>

        <div className="avatar-container">
          <img src="/user.png" alt="Usuário" className="profile-avatar" />
        </div>
      </div>

      <div className="edit-bottom">
        <h3>INFORMAÇÕES PESSOAIS</h3>

        {loading ? (
          <p style={{ textAlign: "center", padding: "20px", color: "#6b7280" }}>
            Carregando informações...
          </p>
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <label>Nome Completo:</label>
            <input
              type="text"
              name="nome_completo"
              value={formData.nome_completo}
              onChange={handleChange}
              required
            />

            <label>Data de Nascimento:</label>
            <input
              type="date"
              name="data_nascimento"
              value={formData.data_nascimento}
              onChange={handleChange}
            />

            <label>SEXO:</label>
            <select name="sexo" value={formData.sexo} onChange={handleChange}>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
              <option value="Outro">Outro</option>
            </select>

            <h3 className="section-title">LOGIN E SENHA</h3>

            <label>Usuário (E-mail):</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Nova Senha (opcional):</label>
            <input
              type="password"
              name="senha"
              placeholder="Digite apenas se desejar alterar"
              value={formData.senha}
              onChange={handleChange}
            />

            <button type="submit" className="save-btn" disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar Alterações"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}