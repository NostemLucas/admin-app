import type { AuthProvider } from "@refinedev/core";
import { TWO_FACTOR_REQUIRED, TWO_FACTOR_SETUP_PATH, fetchMe, sessionAction, type ApiError } from "@/lib/api-client";
import { clearPermissions } from "./access-control-provider";

/**
 * La sesión vive en una cookie httpOnly del servidor del panel (ver `app/api/session`).
 * El login en dos pasos lo maneja la página `/login` directamente; aquí solo se valida la
 * sesión, se identifica al usuario y se cierra la sesión.
 */
export const authProvider: AuthProvider = {
  login: async () => ({ success: true, redirectTo: "/" }),

  logout: async () => {
    await sessionAction("logout").catch(() => undefined);
    clearPermissions();
    return { success: true, redirectTo: "/login" };
  },

  check: async () => {
    try {
      const me = await fetchMe();
      // Sin 2FA activado el panel no se usa: primero hay que configurarlo.
      if (!me.twoFactorEnabled) return { authenticated: false, redirectTo: TWO_FACTOR_SETUP_PATH };
      return { authenticated: true };
    } catch {
      return { authenticated: false, redirectTo: "/login" };
    }
  },

  onError: async (error) => {
    const { statusCode, error: code } = (error ?? {}) as ApiError;
    // 403 significa sin permiso para esa acción, no sesión inválida: no se cierra sesión.
    if (statusCode === 401) return { logout: true, redirectTo: "/login", error };
    if (code === TWO_FACTOR_REQUIRED) return { redirectTo: TWO_FACTOR_SETUP_PATH, error };
    return { error };
  },

  getIdentity: async () => {
    const me = await fetchMe().catch(() => null);
    if (!me) return { id: "unknown", firstName: "Usuario", lastName: "", fullName: "Usuario" };
    const lastName = me.lastNames ?? "";
    return {
      id: me.id,
      firstName: me.names,
      lastName,
      fullName: `${me.names} ${lastName}`.trim(),
      email: me.email,
      avatar: me.image ?? undefined,
      roles: me.roles,
    };
  },

  getPermissions: async () => (await fetchMe().catch(() => null))?.roles ?? [],
};
