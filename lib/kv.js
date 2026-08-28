// Shim de compatibilidade: reexporta do store local que substitui o
// Upstash Redis usado no projeto original. As rotas continuam
// importando { kv, MESSAGES_KEY, USERS_KEY, BANNED_KEY, MAX_MESSAGES }
// deste arquivo sem precisar de mudança.
export {
  kv,
  MESSAGES_KEY,
  USERS_KEY,
  BANNED_KEY,
  MAX_MESSAGES
} from "./store";
