import { NextResponse, type NextRequest } from "next/server";
import { readSessionToken } from "@/lib/session-token";

/**
 * Barrera de servidor: sin sesión no se entrega ninguna página ni se llega al backend.
 * Solo comprueba que la sesión exista. La renovación del token vive en el callback `jwt`,
 * porque renovar aquí en peticiones paralelas gastaría dos veces un refresh token rotativo.
 */
export async function proxy(req: NextRequest) {
  if (await readSessionToken(req)) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ message: "Sesión requerida" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon\\.ico|logo\\.png|shield\\.png).*)"],
};
