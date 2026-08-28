"use client";

import { useRef, useState } from "react";
import { bytesLegiveis } from "./utils";

export default function MessageInput({ onEnviarTexto, onEnviarAnexo }) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [progresso, setProgresso] = useState(null);
  const inputArquivoRef = useRef(null);

  async function handleEnviarTexto(e) {
    e.preventDefault();
    const valor = texto.trim();
    if (!valor || enviando) return;
    setEnviando(true);
    setTexto("");
    try {
      await onEnviarTexto(valor);
    } finally {
      setEnviando(false);
    }
  }

  async function handleArquivo(e) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;

    if (arquivo.size > 4.5 * 1024 * 1024) {
      setProgresso(`"${arquivo.name}" passa de 4,5 MB. Escolha um arquivo menor.`);
      setTimeout(() => setProgresso(null), 4000);
      return;
    }

    setProgresso(`enviando ${arquivo.name} (${bytesLegiveis(arquivo.size)})...`);
    try {
      const formData = new FormData();
      formData.append("file", arquivo);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setProgresso(data.error || "Falha ao enviar arquivo.");
        setTimeout(() => setProgresso(null), 4000);
        return;
      }
      await onEnviarAnexo({
        attachmentUrl: data.url,
        attachmentType: data.type,
        attachmentName: data.name
      });
      setProgresso(null);
    } catch {
      setProgresso("Falha de conexão ao enviar arquivo.");
      setTimeout(() => setProgresso(null), 4000);
    }
  }

  return (
    <div className="barra-envio">
      {progresso && <div className="aviso-upload">{progresso}</div>}
      <form onSubmit={handleEnviarTexto} className="form-envio">
        <button
          type="button"
          className="botao-anexo"
          title="Mandar imagem, gif ou arquivo"
          onClick={() => inputArquivoRef.current?.click()}
        >
          📎
        </button>
        <input
          ref={inputArquivoRef}
          type="file"
          hidden
          onChange={handleArquivo}
          accept="image/*,.gif,.pdf,.zip,.doc,.docx,.mp3,.mp4,.txt"
        />
        <input
          className="input-mensagem"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="escreva um recado..."
          maxLength={2000}
        />
        <button className="botao-enviar" disabled={!texto.trim() || enviando}>
          enviar
        </button>
      </form>
    </div>
  );
}
