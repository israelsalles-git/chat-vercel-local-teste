import { NextResponse } from "next/server";
import { kv, USERS_KEY, BANNED_KEY } from "@/lib/kv";
import { getSessionUsername, isAdmin, COOKIE_NAME } from "@/lib/auth";
import { getPusher, CHANNEL, EVENT_USERS_UPDATED } from "@/lib/pusher-server";

function limparNome(nome) {
  return String(nome || "").trim().slice(0, 24);
}

export async function GET() {
  const username = await getSessionUsername();
  const usersMap = (await kv.hgetall(USERS_KEY)) || {};
  const users = Object.keys(usersMap).sort((a, b) => a.localeCompare(b));

  const payload = { users, me: username, isAdmin: isAdmin(username) };

  if (isAdmin(username)) {
    payload.banned = await kv.smembers(BANNED_KEY);
  }

  return NextResponse.json(payload);
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const username = limparNome(body.username);

  if (username.length < 2) {
    return NextResponse.json(
      { error: "Escolha um nome com pelo menos 2 letras." },
      { status: 400 }
    );
  }

  const banned = await kv.smembers(BANNED_KEY);
  const bannedLower = (banned || []).map((n) => n.toLowerCase());
  if (bannedLower.includes(username.toLowerCase())) {
    return NextResponse.json(
      { error: "Esse nome não pode entrar no chat." },
      { status: 403 }
    );
  }

  await kv.hset(USERS_KEY, {
    [username]: JSON.stringify({ joinedAt: Date.now(), lastSeen: Date.now() })
  });

  try {
    const usersMap = (await kv.hgetall(USERS_KEY)) || {};
    await getPusher().trigger(CHANNEL, EVENT_USERS_UPDATED, {
      users: Object.keys(usersMap).sort((a, b) => a.localeCompare(b))
    });
  } catch (e) {
    console.error("Falha ao avisar Pusher sobre novo usuário", e);
  }

  const response = NextResponse.json({
    username,
    isAdmin: isAdmin(username)
  });

  response.cookies.set(COOKIE_NAME, encodeURIComponent(username), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}

export async function DELETE() {
  const username = await getSessionUsername();
  if (username) {
    await kv.hdel(USERS_KEY, username);
    try {
      const usersMap = (await kv.hgetall(USERS_KEY)) || {};
      await getPusher().trigger(CHANNEL, EVENT_USERS_UPDATED, {
        users: Object.keys(usersMap).sort((a, b) => a.localeCompare(b))
      });
    } catch (e) {
      console.error("Falha ao avisar Pusher sobre saída", e);
    }
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
