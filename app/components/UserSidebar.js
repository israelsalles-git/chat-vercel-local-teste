"use client";

import Avatar from "./Avatar";

export default function UserSidebar({
  usuarios,
  banidos,
  meuNome,
  souAdmin,
  onBanir,
  onDesbanir,
  onSair
}) {
  return (
    <aside className="barra-lateral">
      <div className="cabecalho-lateral">
        <span className="titulo-lateral">quem está aqui</span>
        <span className="contador">{usuarios.length}</span>
      </div>

      <ul className="lista-usuarios">
        {usuarios.map((nome) => (
          <li key={nome} className="item-usuario">
            <Avatar nome={nome} tamanho={28} />
            <span className="nome-usuario">
              {nome}
              {nome === meuNome && <span className="etiqueta-voce"> (você)</span>}
            </span>
            {souAdmin && nome !== meuNome && (
              <button
                className="botao-banir"
                title={`Banir ${nome}`}
                onClick={() => onBanir(nome)}
              >
                banir
              </button>
            )}
          </li>
        ))}
      </ul>

      {souAdmin && banidos && banidos.length > 0 && (
        <div className="secao-banidos">
          <div className="titulo-lateral">banidos</div>
          <ul className="lista-usuarios">
            {banidos.map((nome) => (
              <li key={nome} className="item-usuario">
                <span className="nome-usuario nome-banido">{nome}</span>
                <button className="botao-desbanir" onClick={() => onDesbanir(nome)}>
                  desbanir
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button className="botao-sair" onClick={onSair}>
        sair do chat
      </button>
    </aside>
  );
}
