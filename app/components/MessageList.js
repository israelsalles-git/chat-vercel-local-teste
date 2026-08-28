"use client";

import { useEffect, useRef } from "react";
import Avatar from "./Avatar";
import { formatarHora } from "./utils";

function rotacaoSuave(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return (Math.abs(hash) % 5) - 2; // entre -2 e 2 graus
}

export default function MessageList({ mensagens, meuNome }) {
  const fimRef = useRef(null);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens.length]);

  if (mensagens.length === 0) {
    return (
      <div className="vazio-mural">
        <div className="pin" aria-hidden="true" />
        <p>ninguém escreveu nada ainda. seja a primeira pessoa a pregar um recado aqui.</p>
      </div>
    );
  }

  return (
    <div className="mural">
      {mensagens.map((msg) => {
        const minha = msg.username === meuNome;
        return (
          <div
            key={msg.id}
            className={`linha-mensagem ${minha ? "linha-minha" : ""}`}
          >
            {!minha && <Avatar nome={msg.username} tamanho={32} />}
            <div
              className={`nota ${minha ? "nota-minha" : ""}`}
              style={{ transform: `rotate(${rotacaoSuave(msg.id)}deg)` }}
            >
              <div className="pin pequeno" aria-hidden="true" />
              {!minha && <span className="nota-autor">{msg.username}</span>}

              {msg.text && <p className="nota-texto">{msg.text}</p>}

              {msg.attachmentUrl && msg.attachmentType === "image" && (
                <a href={msg.attachmentUrl} target="_blank" rel="noreferrer">
                  <img
                    src={msg.attachmentUrl}
                    alt={msg.attachmentName || "imagem enviada"}
                    className="nota-imagem"
                  />
                </a>
              )}

              {msg.attachmentUrl && msg.attachmentType === "file" && (
                <a
                  href={msg.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cartao-arquivo"
                >
                  <span className="icone-arquivo">📎</span>
                  <span className="nome-arquivo">
                    {msg.attachmentName || "arquivo"}
                  </span>
                </a>
              )}

              <span className="nota-hora">{formatarHora(msg.createdAt)}</span>
            </div>
          </div>
        );
      })}
      <div ref={fimRef} />
    </div>
  );
}
