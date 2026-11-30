import type { HttpError } from "@refinedev/core";

/** Endpoint del propio panel: agrega el token en el servidor (`app/api/backend`). */
export const API_URL = "/api/backend";

/** El backend responde 403 con este `error` si la cuenta aún no tiene 2FA activado. */
export const TWO_FACTOR_REQUIRED = "TWO_FACTOR_REQUIRED";
export const TWO_FACTOR_SETUP_PATH = "/seguridad/dos-pasos";

export type ApiError = HttpError & { error?: string };

async function toError(res: Response): Promise<ApiError> {
  const body = await res.json().catch(() => ({}));
  // NestJS devuelve `errors` como lista cuando fallan varias validaciones.
  const detail = Array.isArray(body.errors) ? body.errors.join(". ") : null;
  const message = detail || (Array.isArray(body.message) ? body.message.join(". ") : body.message);
  return { message: message ?? `Error ${res.status}`, statusCode: res.status, error: body.error };
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/${path}`, {
    ...init,
    // Con FormData el navegador pone el Content-Type y su boundary: no hay que pisarlo.
    headers: { ...(typeof init?.body === "string" ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (res.status === 204) return undefined as T;
  if (res.ok) return res.json();

  const error = await toError(res);
  // Cuenta sin 2FA: el backend bloquea el panel hasta activarlo.
  if (error.error === TWO_FACTOR_REQUIRED && typeof window !== "undefined") {
    window.location.assign(TWO_FACTOR_SETUP_PATH);
  }
  throw error;
}

/** Acciones de sesión del panel (`app/api/session/[action]`): login, 2FA, contraseñas, invitaciones. */
export async function sessionAction<T = { ok: true }>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`/api/session/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await toError(res);
  return res.json();
}

/** Perfil del usuario con sus roles y permisos (Casbin). */
export interface Me {
  id: string;
  names: string;
  lastNames: string | null;
  email: string;
  image: string | null;
  roles: string[];
  twoFactorEnabled: boolean;
  permissions: Record<string, string[]>;
}

export async function fetchMe(): Promise<Me> {
  const { data } = await request<{ data: Me }>("me");
  return data;
}
