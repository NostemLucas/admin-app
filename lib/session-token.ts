import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

/**
 * Una sola fuente de verdad para el nombre de la cookie: `auth.ts` la crea con este
 * valor y `getToken` la busca con el mismo. Detrás de nginx la petición llega por
 * http aunque el usuario use https, así que no se puede deducir de la URL.
 */
export const SECURE_COOKIES = process.env.AUTH_URL?.startsWith("https://") ?? false;

/** Lee la sesión cifrada de la cookie sin efectos: nunca renueva ni reescribe el token. */
export function readSessionToken(req: NextRequest) {
  return getToken({ req, secret: process.env.AUTH_SECRET, secureCookie: SECURE_COOKIES });
}
