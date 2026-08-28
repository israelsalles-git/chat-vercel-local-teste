// Store local em memória que substitui o Upstash Redis do projeto
// original. Mantém a mesma API usada pelas rotas (hgetall/hset/hdel,
// lrange/rpush/ltrim, sadd/srem/smembers) para que o restante do
// código não precise ser reescrito. Os dados são serializados em um
// arquivo dentro de .next/cache para sobreviver a reinícios do
// `next dev`.

import fs from "node:fs";
import path from "node:path";

export const MESSAGES_KEY = "cantinho:messages";
export const USERS_KEY = "cantinho:users";
export const BANNED_KEY = "cantinho:banned";
export const MAX_MESSAGES = 200;

const STORE_FILE = path.join(process.cwd(), ".next", "cache", "cantinho-store.json");

function emptyState() {
  return {
    [MESSAGES_KEY]: [],
    [USERS_KEY]: {},
    [BANNED_KEY]: []
  };
}

function loadFromDisk() {
  try {
    const raw = fs.readFileSync(STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    const base = emptyState();
    return { ...base, ...parsed };
  } catch {
    return emptyState();
  }
}

function ensureDir() {
  const dir = path.dirname(STORE_FILE);
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {}
}

function saveToDisk(state) {
  ensureDir();
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state), "utf-8");
  } catch (e) {
    console.error("Falha ao persistir store local:", e);
  }
}

// Estado único por processo do dev server. Usamos globalThis para que
// sobreviva a HMR/recarregamentos de módulo durante o desenvolvimento.
const g = globalThis;
if (!g.__cantinhoStore) {
  g.__cantinhoStore = loadFromDisk();
}
const state = g.__cantinhoStore;

function persist() {
  saveToDisk(state);
}

// -------- API estilo Redis usada pelas rotas --------

export const kv = {
  async hgetall(key) {
    return state[key] ? { ...state[key] } : {};
  },
  async hset(key, entries) {
    if (!state[key]) state[key] = {};
    for (const [k, v] of Object.entries(entries)) {
      state[key][k] = v;
    }
    persist();
    return Object.keys(entries).length;
  },
  async hdel(key, field) {
    if (!state[key]) return 0;
    const had = Object.prototype.hasOwnProperty.call(state[key], field);
    delete state[key][field];
    if (had) persist();
    return had ? 1 : 0;
  },
  async lrange(key, start, stop) {
    const list = state[key] || [];
    const len = list.length;
    const norm = (n) => (n < 0 ? Math.max(len + n, 0) : n);
    const s = Math.min(norm(start), len);
    const e = stop < 0 ? len + stop : Math.min(stop, len - 1);
    if (e < s) return [];
    return list.slice(s, e + 1);
  },
  async rpush(key, ...values) {
    if (!state[key]) state[key] = [];
    state[key].push(...values);
    persist();
    return state[key].length;
  },
  async ltrim(key, start, stop) {
    const list = state[key];
    if (!list) return "OK";
    const len = list.length;
    const norm = (n) => (n < 0 ? Math.max(len + n, 0) : n);
    const s = Math.min(norm(start), len);
    const e = stop < 0 ? len + stop : Math.min(stop, len - 1);
    state[key] = e < s ? [] : list.slice(s, e + 1);
    persist();
    return "OK";
  },
  async sadd(key, ...members) {
    if (!state[key]) state[key] = [];
    const set = new Set(state[key]);
    let added = 0;
    for (const m of members) {
      if (!set.has(m)) {
        set.add(m);
        added++;
      }
    }
    state[key] = [...set];
    if (added) persist();
    return added;
  },
  async srem(key, ...members) {
    if (!state[key]) return 0;
    const before = state[key].length;
    const set = new Set(state[key]);
    for (const m of members) set.delete(m);
    state[key] = [...set];
    if (state[key].length !== before) persist();
    return before - state[key].length;
  },
  async smembers(key) {
    return [...(state[key] || [])];
  }
};
