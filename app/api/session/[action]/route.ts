import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  PANEL_URL,
  SESSION_COOKIE,
  TWO_FACTOR_COOKIE,
  clientIp,
  sessionCookie,
  twoFactorCookie,
} from "@/lib/session";

/**
 * Login, 2FA, contraseñas e invitaciones. El panel hace de intermediario (BFF) con Better Auth
 * en el backend: guarda el token de sesión en una cookie httpOnly propia y reenvía la IP del
 * usuario para que el límite de intentos sea por persona.
 */

const API_URL = process.env.BACKEND_API_URL?.replace(/\/$/, "");

/** Mensajes de Better Auth (en inglés) para quien usa el panel. */
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Correo o contraseña incorrectos.",
  INVALID_PASSWORD: "La contraseña no es correcta.",
  BANNED_USER: "Tu cuenta está bloqueada. Contacta a un administrador.",
  INVALID_CODE: "El código no es válido o ya venció.",
  INVALID_BACKUP_CODE: "El código de respaldo no es válido o ya se usó.",
  INVALID_TWO_FACTOR_COOKIE: "La verificación venció. Vuelve a ingresar tu contraseña.",
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "Demasiados intentos. Vuelve a iniciar sesión.",
  PASSWORD_TOO_SHORT: "La contraseña debe tener al menos 12 caracteres.",
  INVALID_TOKEN: "El enlace no es válido o ya venció. Pide uno nuevo.",
  USER_ALREADY_EXISTS: "Ya existe un usuario con ese correo.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ya existe un usuario con ese correo.",
};

interface AuthCall {
  path: string;
  json?: unknown;
  token?: string;
  cookie?: string;
}

async function callAuth(req: NextRequest, { path, json, token, cookie }: AuthCall) {
  const ip = clientIp(req.headers);
  return fetch(`${API_URL}/auth/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Better Auth exige el Origin del panel cuando la petición lleva cookies (CSRF).
      Origin: PANEL_URL,
      ...(ip ? { "X-Forwarded-For": ip } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(json ?? {}),
    redirect: "manual",
    cache: "no-store",
  });
}

async function failFrom(res: Response) {
  const body = (await res.json().catch(() => ({}))) as { code?: string; message?: string };
  const message =
    res.status === 429
      ? "Demasiados intentos. Espera un minuto y vuelve a probar."
      : (body.code && MESSAGES[body.code]) || body.message || "No se pudo completar la operación.";
  return NextResponse.json({ message, code: body.code }, { status: res.status });
}

/** La cookie temporal del backend entre la contraseña y el código (`…two_factor=…`). */
function twoFactorCookieFrom(res: Response): string | null {
  const raw = res.headers.getSetCookie().find((c) => c.split("=")[0]!.includes("two_factor"));
  const pair = raw?.split(";")[0];
  return pair && !pair.endsWith("=") ? pair : null;
}

/** Si el backend emitió o rotó la sesión, se guarda el token nuevo. */
function withSession(response: NextResponse, upstream: Response) {
  const token = upstream.headers.get("set-auth-token");
  if (token) response.cookies.set(sessionCookie(token));
  return response;
}

type Body = Record<string, string | undefined>;
type Handler = (req: NextRequest, body: Body) => Promise<NextResponse>;

const actions: Record<string, Handler> = {
  async login(req, { email, password }) {
    const res = await callAuth(req, { path: "sign-in/email", json: { email, password } });
    if (!res.ok) return failFrom(res);
    const data = (await res.json()) as { twoFactorRedirect?: boolean };
    if (data.twoFactorRedirect) {
      const pending = twoFactorCookieFrom(res);
      if (!pending) return NextResponse.json({ message: "No se pudo iniciar la verificación." }, { status: 502 });
      const response = NextResponse.json({ twoFactor: true });
      response.cookies.set(twoFactorCookie(pending));
      return response;
    }
    // Usuario sin 2FA todavía: entra, pero el panel le pide activarlo antes de nada.
    return withSession(NextResponse.json({ twoFactor: false }), res);
  },

  /**
   * Código del segundo factor. Sirve para el login (con la cookie temporal) y para terminar
   * de activar el 2FA desde una sesión ya abierta.
   */
  async verify(req, { code, method }) {
    const pending = req.cookies.get(TWO_FACTOR_COOKIE)?.value;
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!pending && !token) return NextResponse.json({ message: "Vuelve a iniciar sesión." }, { status: 401 });

    const path = method === "backup" ? "two-factor/verify-backup-code" : "two-factor/verify-totp";
    const res = await callAuth(req, pending ? { path, json: { code }, cookie: pending } : { path, json: { code }, token });
    if (!res.ok) return failFrom(res);
    const response = withSession(NextResponse.json({ ok: true }), res);
    response.cookies.delete(TWO_FACTOR_COOKIE);
    return response;
  },

  /** Primer paso para activar el 2FA: devuelve el URI del QR y los códigos de respaldo. */
  async "enable-2fa"(req, { password }) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!token) return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });
    const res = await callAuth(req, { path: "two-factor/enable", json: { password }, token });
    if (!res.ok) return failFrom(res);
    const { totpURI, backupCodes } = (await res.json()) as { totpURI: string; backupCodes: string[] };
    return NextResponse.json({ totpURI, backupCodes });
  },

  async logout(req) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (token) await callAuth(req, { path: "sign-out", token }).catch(() => undefined);
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(SESSION_COOKIE);
    response.cookies.delete(TWO_FACTOR_COOKIE);
    return response;
  },

  /** Siempre responde lo mismo, exista o no la cuenta: no revela qué correos están registrados. */
  async forgot(req, { email }) {
    const res = await callAuth(req, { path: "request-password-reset", json: { email } });
    if (!res.ok && res.status !== 400) return failFrom(res);
    return NextResponse.json({ ok: true });
  },

  async reset(req, { token, newPassword }) {
    const res = await callAuth(req, { path: "reset-password", json: { token, newPassword } });
    return res.ok ? NextResponse.json({ ok: true }) : failFrom(res);
  },

  async "change-password"(req, { currentPassword, newPassword }) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!token) return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });
    const res = await callAuth(req, {
      path: "change-password",
      json: { currentPassword, newPassword, revokeOtherSessions: true },
      token,
    });
    return res.ok ? withSession(NextResponse.json({ ok: true }), res) : failFrom(res);
  },

  /**
   * Alta de una persona (solo admin): se crea con una contraseña aleatoria que nadie conoce y
   * se le envía el enlace para elegir la suya. Así la contraseña nunca pasa por el admin.
   */
  async invite(req, { email, name, lastNames, role }) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    if (!token) return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });
    const created = await callAuth(req, {
      path: "admin/create-user",
      json: { email, name, role, password: randomBytes(24).toString("base64url"), data: { lastNames: lastNames || null } },
      token,
    });
    if (!created.ok) return failFrom(created);
    const mail = await callAuth(req, { path: "request-password-reset", json: { email } });
    return NextResponse.json({ ok: true, emailSent: mail.ok }, { status: 201 });
  },
};

export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
  if (!API_URL) return NextResponse.json({ message: "BACKEND_API_URL no está configurada" }, { status: 503 });
  // Solo desde el propio panel: otro sitio no puede disparar un login, logout o invitación.
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return NextResponse.json({ message: "Origen no permitido" }, { status: 403 });

  const { action } = await ctx.params;
  const handler = Object.hasOwn(actions, action) ? actions[action] : undefined;
  if (!handler) return NextResponse.json({ message: "Acción no disponible" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as Body;
  try {
    return await handler(req, body);
  } catch {
    return NextResponse.json({ message: "No se pudo conectar con el backend" }, { status: 502 });
  }
}
