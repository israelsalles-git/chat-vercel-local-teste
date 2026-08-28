import { NextResponse } from "next/server";
import { kv, MESSAGES_KEY, MAX_MESSAGES } from "@/lib/kv";
import { getSessionUsername } from "@/lib/auth";
import {
  getPusher,
  CHANNEL,
  EVENT_NEW_MESSAGE
} from "@/lib/pusher-server";

export async function GET() {
  const raw = (await kv.lrange(MESSAGES_KEY, -MAX_MESSAGES, -1)) || [];
  const messages = raw
    .map((item) => {
      if (typeof item === "string") {
        try {
          return JSON.parse(item);
        } catch {
          return null;
        }
      }
      return item;
    })
    .filter(Boolean);

  return NextResponse.json({ messages });
}

export async function POST(request) {
  const username = await getSessionUsername();
  if (!username) {
    return NextResponse.json(
      { error: "Você precisa entrar no chat primeiro." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const text = String(body.text || "").trim().slice(0, 2000);
  const attachmentUrl = body.attachmentUrl || null;
  const attachmentType = body.attachmentType || null;
  const attachmentName = body.attachmentName || null;

  if (!text && !attachmentUrl) {
    return NextResponse.json(
      { error: "Mensagem vazia." },
      { status: 400 }
    );
  }

  const message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    username,
    text,
    attachmentUrl,
    attachmentType,
    attachmentName,
    createdAt: Date.now()
  };

  await kv.rpush(MESSAGES_KEY, JSON.stringify(message));
  await kv.ltrim(MESSAGES_KEY, -MAX_MESSAGES, -1);

  try {
    await getPusher().trigger(CHANNEL, EVENT_NEW_MESSAGE, message);
  } catch (e) {
    console.error("Falha ao publicar mensagem no Pusher", e);
  }

  return NextResponse.json({ message });
}
