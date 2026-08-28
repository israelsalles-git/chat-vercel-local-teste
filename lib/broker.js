// Broker local de eventos que substitui o Pusher usado pelo projeto
// original. Mantém os mesmos nomes de canal/evento (CHANNEL,
// EVENT_NEW_MESSAGE, EVENT_USERS_UPDATED) e expõe:
//
//   - subscribe(callback): registra um listener SSE
//   - publish(event, payload): dispara um evento para todos os
//     listeners conectados
//
// As rotas que antes chamavam `getPusher().trigger(...)` agora chamam
// `publish(...)`. O cliente (ChatApp.js) passa a usar EventSource em
// vez de pusher-js.

export const CHANNEL = "cantinho-geral";
export const EVENT_NEW_MESSAGE = "nova-mensagem";
export const EVENT_USERS_UPDATED = "usuarios-atualizados";

const g = globalThis;
if (!g.__cantinhoBroker) {
  g.__cantinhoBroker = { listeners: new Set() };
}
const broker = g.__cantinhoBroker;

export function subscribe(callback) {
  broker.listeners.add(callback);
  return () => broker.listeners.delete(callback);
}

export function publish(event, payload) {
  for (const cb of broker.listeners) {
    try {
      cb({ event, payload });
    } catch (e) {
      console.error("Listener SSE falhou:", e);
    }
  }
}
