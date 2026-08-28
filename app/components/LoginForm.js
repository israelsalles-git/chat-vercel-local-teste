"use client";

import { useState } from "react";

export default function LoginForm({ onEntrar }) {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (nome.trim().length < 2) {
      setErro("Escolha um nome com pelo menos 2 letras.");
      return;
    }
    setCarregando(true);
    setErro("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: nome.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setErro(data.error || "Não foi possível entrar.");
        setCarregando(false);
        return;
      }
      onEntrar(data.username, data.isAdmin);
    } catch {
      setErro("Falha de conexão. Tente de novo.");
      setCarregando(false);
    }
  }

  return (
    <div className="tela-login">
      <div className="cartao-login">
        <div className="pin" aria-hidden="true" />
        <h1 className="titulo-login">o cantinho</h1>
        <p className="subtitulo-login">
          um cantinho pra conversar, mandar figurinha e arquivo com a galera.
        </p>
        <form onSubmit={handleSubmit} className="form-login">
          <label htmlFor="nome" className="rotulo">
            como você quer ser chamado?
          </label>
          <input
            id="nome"
            className="input-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="ex: joão"
            maxLength={24}
            autoFocus
          />
          {erro && <p className="mensagem-erro">{erro}</p>}
          <button className="botao-entrar" disabled={carregando}>
            {carregando ? "entrando..." : "entrar no chat"}
          </button>
        </form>
      </div>
    </div>
  );
}
