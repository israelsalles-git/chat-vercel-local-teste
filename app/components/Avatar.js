"use client";

import { corDoNome, iniciais } from "./utils";

export default function Avatar({ nome, tamanho = 36 }) {
  return (
    <div
      className="avatar"
      style={{
        background: corDoNome(nome),
        width: tamanho,
        height: tamanho,
        fontSize: Math.max(11, tamanho * 0.4)
      }}
      title={nome}
    >
      {iniciais(nome)}
    </div>
  );
}
