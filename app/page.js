"use client";

import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import ChatApp from "./components/ChatApp";

export default function Home() {
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessao] = useState(null); // { nome, souAdmin }

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => {
        if (data.me) {
          setSessao({ nome: data.me, souAdmin: data.isAdmin });
        }
      })
      .finally(() => setCarregando(false));
  }, []);

  async function handleSair() {
    await fetch("/api/users", { method: "DELETE" });
    setSessao(null);
  }

  if (carregando) {
    return <div className="tela-carregando">abrindo o cantinho...</div>;
  }

  if (!sessao) {
    return (
      <LoginForm
        onEntrar={(nome, souAdmin) => setSessao({ nome, souAdmin })}
      />
    );
  }

  return <ChatApp nome={sessao.nome} souAdmin={sessao.souAdmin} onSair={handleSair} />;
}
