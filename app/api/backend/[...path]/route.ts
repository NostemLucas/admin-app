import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken } from "@/lib/session-token";

const API_URL = process.env.BACKEND_API_URL;

/** Solo se reenvía lo que el panel gestiona; el resto del backend no se alcanza por aquí. */
const ALLOWED_RESOURCES = new Set(["alerts", "publications"]);

function isAllowed(path: string[], method: string) {
  // `params` llega decodificado: %2e%2e se vuelve «..» y escaparía de la lista permitida.
  if (path.some((segment) => segment === "." || segment === "..")) return false;
  // De auth solo hace falta el perfil con los permisos del usuario.
  if (path[0] === "auth") return method === "GET" && path.length === 2 && path[1] === "me";
  return ALLOWED_RESOURCES.has(path[0]);
}

function fail(status: number, message: string, code?: string) {
  return NextResponse.json({ message, code }, { status });
}

/**
 * El navegador habla solo con este endpoint. El servidor descifra la sesión y agrega el
 * token, de modo que ni el token ni la dirección de la API llegan al cliente. (Las imágenes
 * subidas sí traen su URL pública: el navegador las descarga directo de `/uploads`.)
 */
async function forward(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  if (!API_URL) return fail(503, "BACKEND_API_URL no está configurada");

  const { path } = await ctx.params;
  if (!isAllowed(path, req.method)) return fail(404, "Recurso no disponible");

  const fetchSite = req.headers.get("sec-fetch-site");
  if (req.method !== "GET" && fetchSite && fetchSite !== "same-origin") {
    return fail(403, "Origen no permitido");
  }

  const token = await readSessionToken(req);
  if (!token?.accessToken) return fail(401, "Sesión requerida");
  // El navegador lo ve como señal para renovar la sesión y reintentar (`data-provider`).
  if (token.error || (token.expiresAt && Date.now() / 1000 >= token.expiresAt)) {
    return fail(401, "Sesión vencida", "token_expired");
  }

  const body = req.method === "GET" ? undefined : await req.arrayBuffer();
  const hasBody = Boolean(body?.byteLength);
  const contentType = req.headers.get("content-type");
  const url = `${API_URL.replace(/\/$/, "")}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        Accept: "application/json",
        ...(hasBody && contentType ? { "Content-Type": contentType } : {}),
      },
      body: hasBody ? body : undefined,
      // Un redirect llevaría el token a otra dirección.
      redirect: "manual",
      cache: "no-store",
    });
    return new Response(upstream.status === 204 ? null : upstream.body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return fail(502, "No se pudo conectar con el backend");
  }
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
