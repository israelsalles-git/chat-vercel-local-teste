// Shim de compatibilidade: reexporta do broker local que substitui o
// Pusher usado no projeto original. As rotas continuam importando
// { getPusher, CHANNEL, EVENT_NEW_MESSAGE, EVENT_USERS_UPDATED } sem
// precisar de mudança.
//
// `getPusher()` retorna um objeto com o mesmo método `trigger(channel,
// event, payload)` usado pelas rotas, então a chamada em cada rota
// continua igual.
import { publish, CHANNEL, EVENT_NEW_MESSAGE, EVENT_USERS_UPDATED } from "./broker";

export { CHANNEL, EVENT_NEW_MESSAGE, EVENT_USERS_UPDATED };

export function getPusher() {
  return {
    async trigger(_channel, event, payload) {
      publish(event, payload);
    }
  };
}
