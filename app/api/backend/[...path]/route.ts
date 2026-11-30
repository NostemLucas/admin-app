import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, clientIp } from "@/lib/session";

const API_URL = process.env.BACKEND_API_URL;

/** Solo se reenvía lo que el panel gestiona; el resto del backend no se alcanza por aquí. */
const ALLOWED_RESOURCES = new Set(["alerts", "publications", "incident-reports"]);
/** Gestión de usuarios (plugin admin de Better Auth). El backend exige rol admin en cada una. */
const ADMIN_OPERATIONS = new Set(["create-user", "set-role", "ban-user", "unban-user", "revoke-user-sessions"]);

function isAllowed(path: string[], method: string) {
  // `params` llega decodificado: %2e%2e se vuelve «..» y escaparía de la lista permitida.
  if (path.some((segment) => segment === "." || segment === "..")) return false;
  // Perfil y permisos del usuario.
  if (path[0] === "me") return method === "GET" && path.length === 1;
  // Listado de usuarios: solo lectura; los cambios van por auth/admin.
  if (path[0] === "users") return method === "GET" && path.length <= 2;
  if (path[0] === "auth") {
    return method === "POST" && path.length === 3 && path[1] === "admin" && ADMIN_OPERATIONS.has(path[2]!);
  }
  return ALLOWED_RESOURCES.has(path[0]!);
}

function fail(status: number, message: string, error?: string) {
  return NextResponse.json({ message, error }, { status });
}

/**
 * El navegador habla solo con este endpoint. El servidor lee la sesión de su cookie httpOnly
 * y agrega el token, de modo que ni el token ni la dirección de la API llegan al cliente.
 * (Las imágenes subidas sí traen su URL pública: el navegador las descarga directo de `/uploads`.)
 */
async function forward(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  if (!API_URL) return fail(503, "BACKEND_API_URL no está configurada");

  const { path } = await ctx.params;
  if (!isAllowed(path, req.method)) return fail(404, "Recurso no disponible");

  const fetchSite = req.headers.get("sec-fetch-site");
  if (req.method !== "GET" && fetchSite && fetchSite !== "same-origin") {
    return fail(403, "Origen no permitido");
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return fail(401, "Sesión requerida");

  const body = req.method === "GET" ? undefined : await req.arrayBuffer();
  const hasBody = Boolean(body?.byteLength);
  const contentType = req.headers.get("content-type");
  const ip = clientIp(req.headers);
  const url = `${API_URL.replace(/\/$/, "")}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(hasBody && contentType ? { "Content-Type": contentType } : {}),
        ...(ip ? { "X-Forwarded-For": ip } : {}),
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
