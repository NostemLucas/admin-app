import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

/**
 * Barrera de servidor: sin cookie de sesión no se entrega ninguna página ni se llega al
 * backend. Solo comprueba que exista; si el token ya no vale, el backend responde 401.
 */
export async function proxy(req: NextRequest) {
  if (req.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  // Públicas: login, recuperar y restablecer contraseña, y las rutas que crean la sesión.
  matcher: [
    "/((?!login|recuperar|restablecer|api/session|_next/static|_next/image|favicon\\.ico|logo\\.png|shield\\.png).*)",
  ],
};
