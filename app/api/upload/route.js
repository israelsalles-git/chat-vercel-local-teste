import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getSessionUsername } from "@/lib/auth";

// Limite de tamanho aceito por essa rota (mantém o teto do projeto
// original).
const MAX_BYTES = 4.5 * 1024 * 1024;

// Pasta pública de uploads. Os arquivos ficam disponíveis em
// /uploads/<nome> porque o Next.js serve automaticamente o conteúdo de
// `public/` como estático. Isso substitui o Vercel Blob do projeto
// original, sem precisar de token externo.
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

async function garantirPasta() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function POST(request) {
  const username = await getSessionUsername();
  if (!username) {
    return NextResponse.json(
      { error: "Você precisa entrar no chat primeiro." },
      { status: 401 }
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Arquivo maior que 4,5 MB. Escolha um menor." },
      { status: 413 }
    );
  }

  await garantirPasta();

  const nomeSeguro = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const unico = crypto.randomBytes(6).toString("hex");
  const nomeFinal = `${Date.now()}-${unico}-${nomeSeguro}`;
  const caminhoFinal = path.join(UPLOAD_DIR, nomeFinal);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(caminhoFinal, buffer);

  const url = `/uploads/${nomeFinal}`;
  const attachmentType = file.type?.startsWith("image/") ? "image" : "file";

  return NextResponse.json({
    url,
    type: attachmentType,
    name: file.name
  });
}
