import { NextResponse } from "next/server";
import { kv, USERS_KEY, BANNED_KEY } from "@/lib/kv";
import { getSessionUsername, isAdmin } from "@/lib/auth";
import { getPusher, CHANNEL, EVENT_USERS_UPDATED } from "@/lib/pusher-server";

async function avisarUsuariosAtualizados() {
  const usersMap = (await kv.hgetall(USERS_KEY)) || {};
  try {
    await getPusher().trigger(CHANNEL, EVENT_USERS_UPDATED, {
      users: Object.keys(usersMap).sort((a, b) => a.localeCompare(b))
    });
  } catch (e) {
    console.error("Falha ao avisar Pusher", e);
  }
}

export async function POST(request) {
  const requester = await getSessionUsername();
  if (!isAdmin(requester)) {
    return NextResponse.json({ error: "Só o administrador pode fazer isso." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const alvo = String(body.username || "").trim();
  const acao = body.action;

  if (!alvo) {
    return NextResponse.json({ error: "Informe um usuário." }, { status: 400 });
  }

  if (acao === "ban") {
    await kv.sadd(BANNED_KEY, alvo);
    await kv.hdel(USERS_KEY, alvo);
  } else if (acao === "unban") {
    await kv.srem(BANNED_KEY, alvo);
  } else {
    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  }

  await avisarUsuariosAtualizados();

  return NextResponse.json({ ok: true });
}
