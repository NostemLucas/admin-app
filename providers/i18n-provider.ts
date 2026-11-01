import type { I18nProvider } from "@refinedev/core";

/** Refine trae sus textos en inglés. El panel solo existe en español: alcanza con un diccionario. */
const ES: Record<string, string> = {
  "buttons.create": "Crear",
  "buttons.edit": "Editar",
  "buttons.show": "Ver",
  "buttons.list": "Lista",
  "buttons.clone": "Duplicar",
  "buttons.refresh": "Actualizar",
  "buttons.delete": "Eliminar",
  "buttons.confirm": "¿Confirmas?",
  "buttons.cancel": "Cancelar",
  "buttons.save": "Guardar",
  "buttons.clear": "Limpiar",
  "buttons.apply": "Aplicar",
  "buttons.undo": "Deshacer",
  "buttons.notAccessTitle": "No tienes permiso para esta acción",
  "actions.list": "Lista",
  "actions.create": "Crear",
  "actions.edit": "Editar",
  "actions.show": "Detalle",
  "notifications.createSuccess": "Creado correctamente",
  "notifications.createError": "No se pudo crear",
  "notifications.editSuccess": "Cambios guardados",
  "notifications.editError": "No se pudieron guardar los cambios",
  "notifications.deleteSuccess": "Eliminado correctamente",
  "notifications.deleteError": "No se pudo eliminar",
  "notifications.success": "Listo",
  "notifications.error": "Error",
  "notifications.undoable": "Tienes {{seconds}} segundos para deshacer",
  "warnWhenUnsavedChanges": "Hay cambios sin guardar. ¿Salir de todos modos?",
  "pages.error.title": "Página no encontrada.",
  "table.filter.combobox.placeholder": "Seleccionar...",
  "table.filter.combobox.search": "Buscar...",
  "table.filter.combobox.noResults": "Sin resultados.",
  "table.noData": "Sin resultados.",
};

export const i18nProvider: I18nProvider = {
  translate: (key, options, defaultMessage) => {
    const text = ES[key] ?? (typeof options === "string" ? options : defaultMessage) ?? key;
    if (typeof options !== "object" || options === null) return text;
    return text.replace(/\{\{(\w+)\}\}/g, (_, name) => String((options as Record<string, unknown>)[name] ?? ""));
  },
  changeLocale: async () => undefined,
  getLocale: () => "es",
};
