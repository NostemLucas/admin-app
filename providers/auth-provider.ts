import type { AuthProvider } from "@refinedev/core";
import { signIn, signOut, getSession } from "next-auth/react";

export const authProvider: AuthProvider = {
  login: async () => {
    await signIn("authentik", { redirectTo: "/" });
    return { success: true };
  },

  logout: async () => {
    await signOut({ redirectTo: "/login" });
    return { success: true };
  },

  check: async () => {
    const session = await getSession();
    // Si Authentik ya no renueva la sesión, hay que volver a entrar.
    return session && !session.error ? { authenticated: true } : { authenticated: false, redirectTo: "/login" };
  },

  onError: async (error) => {
    const status = (error as { statusCode?: number })?.statusCode;
    // 403 significa sin permiso para esa acción, no sesión inválida: no se cierra sesión.
    if (status === 401) {
      return { logout: true, redirectTo: "/login", error };
    }
    return { error };
  },

  getIdentity: async () => {
    const session = await getSession();
    if (!session?.user) {
      return { id: "unknown", firstName: "Usuario", lastName: "", fullName: "Usuario" };
    }
    const fullName = session.user.name ?? session.user.email ?? "Usuario";
    const [firstName, ...rest] = fullName.split(" ");
    return {
      id: session.user.email ?? "unknown",
      firstName,
      lastName: rest.join(" "),
      fullName,
      email: session.user.email ?? undefined,
      avatar: session.user.image ?? undefined,
    };
  },
};
