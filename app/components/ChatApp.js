"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import UserSidebar from "./UserSidebar";

export default function ChatApp({ nome, souAdmin, onSair }) {
  const [mensagens, setMensagens] = useState([]);
  const [usuarios, setUsuarios] = useState([nome]);
  const [banidos, setBanidos] = useState([]);
  const [sidebarAberta, setSidebarAberta] = useState(false);
  const sseRef = useRef(null);

  useEffect(() => {
    let ativo = true;

    async function carregarInicial() {
      const [resMsgs, resUsers] = await Promise.all([
        fetch("/api/messages"),
        fetch("/api/users")
      ]);
      const dataMsgs = await resMsgs.json();
      const dataUsers = await resUsers.json();
      if (!ativo) return;
      setMensagens(dataMsgs.messages || []);
      setUsuarios(dataUsers.users || [nome]);
      if (dataUsers.banned) setBanidos(dataUsers.banned);
    }

    carregarInicial();

    // Substitui o Pusher do projeto original: usamos Server-Sent Events
    // para receber, em tempo real, novas mensagens e mudanças na lista
    // de usuários. Não depende de nenhuma chave externa.
    const es = new EventSource("/api/events");
    sseRef.current = es;

    es.addEventListener("nova-mensagem", (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        setMensagens((atual) => {
          if (atual.some((m) => m.id === msg.id)) return atual;
          return [...atual, msg];
        });
      } catch {}
    });

    es.addEventListener("usuarios-atualizados", (ev) => {
      try {
        const data = JSON.parse(ev.data);
        setUsuarios(data.users || []);
      } catch {}
      fetch("/api/users")
        .then((r) => r.json())
        .then((d) => {
          if (d.banned) setBanidos(d.banned);
        })
        .catch(() => {});
    });

    return () => {
      ativo = false;
      sseRef.current?.close();
    };
  }, [nome]);

  const enviarMensagem = useCallback(async (payload) => {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.message) {
      setMensagens((atual) => {
        if (atual.some((m) => m.id === data.message.id)) return atual;
        return [...atual, data.message];
      });
    }
  }, []);

  async function handleBanir(alvo) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: alvo, action: "ban" })
    });
  }

  async function handleDesbanir(alvo) {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: alvo, action: "unban" })
    });
    const d = await (await fetch("/api/users")).json();
    if (d.banned) setBanidos(d.banned);
  }

  return (
    <div className="app-chat">
      <header className="cabecalho-chat">
        <h1 className="marca">o cantinho</h1>
        <button
          className="botao-pessoas"
          onClick={() => setSidebarAberta((v) => !v)}
        >
          👥 {usuarios.length}
        </button>
      </header>

      <div className="corpo-chat">
        <main className="area-mural">
          <MessageList mensagens={mensagens} meuNome={nome} />
          <MessageInput
            onEnviarTexto={(texto) => enviarMensagem({ text: texto })}
            onEnviarAnexo={(anexo) => enviarMensagem(anexo)}
          />
        </main>

        <div className={`envelope-lateral ${sidebarAberta ? "aberta" : ""}`}>
          <UserSidebar
            usuarios={usuarios}
            banidos={banidos}
            meuNome={nome}
            souAdmin={souAdmin}
            onBanir={handleBanir}
            onDesbanir={handleDesbanir}
            onSair={onSair}
          />
        </div>
      </div>
    </div>
  );
}
