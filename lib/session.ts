import { isIP } from "node:net";

/**
 * Sesión del panel. El servidor del panel (BFF) guarda el token de sesión de Better Auth en
 * una cookie httpOnly: el navegador nunca lo ve ni lo puede leer con JavaScript.
 */

/** URL pública del panel. Con https activa cookies seguras; es también el Origin que espera el backend. */
export const PANEL_URL = (process.env.PANEL_URL ?? "http://localhost:3000").replace(/\/$/, "");
const SECURE = PANEL_URL.startsWith("https://");

// `__Host-` obliga a Secure, Path=/ y sin Domain: la cookie no se comparte con subdominios.
export const SESSION_COOKIE = SECURE ? "__Host-csirt_session" : "csirt_session";
/** Cookie temporal del backend entre la contraseña y el código 2FA. */
export const TWO_FACTOR_COOKIE = SECURE ? "__Host-csirt_2fa" : "csirt_2fa";

/** Igual que la sesión del backend: una jornada. */
const SESSION_MAX_AGE = 8 * 60 * 60;
const TWO_FACTOR_MAX_AGE = 10 * 60;

const base = { httpOnly: true, secure: SECURE, sameSite: "lax" as const, path: "/" };
export const sessionCookie = (value: string) => ({ name: SESSION_COOKIE, value, ...base, maxAge: SESSION_MAX_AGE });
export const twoFactorCookie = (value: string) => ({ name: TWO_FACTOR_COOKIE, value, ...base, maxAge: TWO_FACTOR_MAX_AGE });

/**
 * IP del usuario según el nginx de delante, para que el backend aplique el límite de intentos
 * de login por persona y no a todo el panel. X-Real-IP lo fija nginx y no se puede falsificar;
 * en X-Forwarded-For solo la última IP es fiable.
 */
export function clientIp(headers: Headers): string | null {
  const candidate = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",").at(-1);
  const ip = candidate?.trim();
  return ip && isIP(ip) ? ip : null;
}
