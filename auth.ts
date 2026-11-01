import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";
import Authentik from "next-auth/providers/authentik";
import { SECURE_COOKIES } from "@/lib/session-token";

/** Renueva un poco antes de que venza, para no enviar al backend un token a punto de expirar. */
const REFRESH_MARGIN_SECONDS = 30;

/**
 * Varias peticiones o pestañas pueden pedir la sesión con la misma cookie vencida. Authentik
 * puede invalidar un refresh token al usarlo, así que se usa una sola vez y las demás reciben
 * ese mismo resultado. Se conserva unos segundos porque el navegador tarda en guardar la
 * cookie nueva. Vive en memoria: el panel debe correr en un solo proceso (no en PM2 cluster).
 */
const REFRESH_REUSE_MS = 10_000;
const refreshes = new Map<string, Promise<Partial<JWT>>>();

function refreshOnce(token: JWT): Promise<Partial<JWT>> {
  const key = token.refreshToken;
  if (!key) return Promise.resolve({ error: "RefreshTokenError" });
  let pending = refreshes.get(key);
  if (!pending) {
    pending = refreshAccessToken(key);
    refreshes.set(key, pending);
    setTimeout(() => refreshes.delete(key), REFRESH_REUSE_MS);
  }
  return pending;
}

async function refreshAccessToken(refreshToken: string): Promise<Partial<JWT>> {
  try {
    const issuer = process.env.AUTHENTIK_ISSUER_URL?.replace(/\/$/, "");
    const discovery = await fetch(`${issuer}/.well-known/openid-configuration`);
    if (!discovery.ok) throw new Error(`Discovery respondió ${discovery.status}`);
    const { token_endpoint: tokenEndpoint } = (await discovery.json()) as { token_endpoint: string };

    const res = await fetch(tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: process.env.AUTHENTIK_CLIENT_ID ?? "",
        client_secret: process.env.AUTHENTIK_CLIENT_SECRET ?? "",
      }),
    });
    if (!res.ok) throw new Error(`Authentik respondió ${res.status} al renovar`);
    const fresh = (await res.json()) as { access_token: string; expires_in: number; refresh_token?: string };

    return {
      accessToken: fresh.access_token,
      expiresAt: Math.floor(Date.now() / 1000) + fresh.expires_in,
      // Authentik puede rotar el refresh token: si manda uno nuevo, el anterior deja de servir.
      refreshToken: fresh.refresh_token ?? refreshToken,
      error: undefined,
    };
  } catch (error) {
    console.error("No se pudo renovar la sesión:", error instanceof Error ? error.message : "error desconocido");
    return { error: "RefreshTokenError" };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Authentik({
      issuer: process.env.AUTHENTIK_ISSUER_URL,
      clientId: process.env.AUTHENTIK_CLIENT_ID,
      clientSecret: process.env.AUTHENTIK_CLIENT_SECRET,
      // offline_access es lo que hace que Authentik entregue un refresh token.
      authorization: { params: { scope: "openid profile email offline_access" } },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  useSecureCookies: SECURE_COOKIES,
  // Jornada de trabajo: un panel que publica en nombre del CSIRT no debe quedar abierto 30 días.
  session: { maxAge: 8 * 60 * 60 },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at,
          error: undefined,
        };
      }
      if (token.expiresAt && Date.now() / 1000 < token.expiresAt - REFRESH_MARGIN_SECONDS) return token;
      return { ...token, ...(await refreshOnce(token)) };
    },
    // Los tokens se quedan en la cookie cifrada: la sesión que ve el navegador no los incluye.
    async session({ session, token }) {
      session.error = token.error;
      return session;
    },
  },
});
