import type { AccessControlProvider } from "@refinedev/core";
import { request } from "@/lib/api-client";

type Permissions = Record<string, string[]>;

/** Nombre de cada recurso en las políticas del backend (Casbin). */
const SUBJECTS: Record<string, string> = { alerts: "Alert", publications: "Publication" };
const ACTIONS: Record<string, string> = {
  list: "read",
  show: "read",
  create: "create",
  edit: "update",
  delete: "delete",
  publish: "publish",
};

let snapshot: Promise<Permissions> | null = null;
function loadPermissions() {
  snapshot ??= request<{ data: { permissions: Permissions } }>("auth/me")
    .then(({ data }) => data.permissions)
    .catch((error) => {
      snapshot = null;
      throw error;
    });
  return snapshot;
}

/**
 * Oculta lo que el rol no puede hacer, con los permisos que el backend entrega en
 * `/auth/me`. Es solo para la interfaz: quien decide de verdad es el backend en cada
 * petición. Por eso, si `/auth/me` falla no se oculta nada: el backend sigue rechazando.
 */
export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource, action }) => {
    const subject = resource ? SUBJECTS[resource] : undefined;
    const backendAction = ACTIONS[action];
    if (!subject || !backendAction) return { can: true };
    try {
      const permissions = await loadPermissions();
      return { can: permissions[subject]?.includes(backendAction) ?? false };
    } catch {
      return { can: true };
    }
  },
  options: { buttons: { enableAccessControl: true, hideIfUnauthorized: true } },
};
