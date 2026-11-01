import type { HttpError } from "@refinedev/core";
import { getSession } from "next-auth/react";

/** Endpoint del propio panel: agrega el token en el servidor (`app/api/backend`). */
export const API_URL = "/api/backend";

// Varias peticiones pueden vencer juntas: todas esperan una sola renovación.
let renewal: Promise<unknown> | null = null;
function renewSession() {
  renewal ??= getSession().finally(() => {
    renewal = null;
  });
  return renewal;
}

export async function request<T>(path: string, init?: RequestInit, isRetry = false): Promise<T> {
  const res = await fetch(`${API_URL}/${path}`, {
    ...init,
    // Con FormData el navegador pone el Content-Type y su boundary: no hay que pisarlo.
    headers: { ...(typeof init?.body === "string" ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (res.ok) return body;

  if (body.code === "token_expired" && !isRetry) {
    await renewSession();
    return request<T>(path, init, true);
  }
  // NestJS devuelve `message` como lista cuando fallan varias validaciones.
  const message = Array.isArray(body.message) ? body.message.join(". ") : body.message;
  const error: HttpError = { message: message ?? `Error ${res.status}`, statusCode: res.status };
  throw error;
}
