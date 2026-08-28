import { cookies } from "next/headers";

export const COOKIE_NAME = "cantinho_usuario";

export async function getSessionUsername() {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function isAdmin(username) {
  if (!username) return false;
  const admin = process.env.ADMIN_USERNAME || "";
  return admin.trim().toLowerCase() === username.trim().toLowerCase();
}
