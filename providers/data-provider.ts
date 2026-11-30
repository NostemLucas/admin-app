import type { DataProvider, CrudSorting, CrudFilters } from "@refinedev/core";
import { API_URL, request } from "@/lib/api-client";

interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number };
}

/** Todas las respuestas del backend vienen dentro de `{ data }`. */
interface ItemResponse<T> {
  data: T;
}

function buildSortParams(sorters?: CrudSorting): Record<string, string> {
  const [sorter] = sorters ?? [];
  if (!sorter) return {};
  return { sortBy: sorter.field, sortOrder: sorter.order === "asc" ? "ASC" : "DESC" };
}

// El backend no soporta filtros genéricos por campo — solo query params puntuales
// (search, type, severity, status, category) definidos en cada Find*Dto.
function buildFilterParams(filters?: CrudFilters): Record<string, string> {
  const params: Record<string, string> = {};
  for (const filter of filters ?? []) {
    if ("field" in filter && typeof filter.value === "string" && filter.value) {
      params[filter.field] = filter.value;
    }
  }
  return params;
}

export const dataProvider: DataProvider = {
  getApiUrl: () => API_URL,

  getList: async ({ resource, pagination, sorters, filters }) => {
    const page = pagination?.currentPage ?? 1;
    const limit = pagination?.pageSize ?? 10;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      ...buildSortParams(sorters),
      ...buildFilterParams(filters),
    });

    const json = await request<PaginatedResponse<Record<string, unknown>>>(`${resource}?${params.toString()}`);

    return { data: json.data as never, total: json.meta.total };
  },

  getOne: async ({ resource, id }) => {
    const { data } = await request<ItemResponse<unknown>>(`${resource}/${id}`);
    return { data: data as never };
  },

  create: async ({ resource, variables }) => {
    const { data } = await request<ItemResponse<unknown>>(resource, {
      method: "POST",
      body: JSON.stringify(variables),
    });
    return { data: data as never };
  },

  update: async ({ resource, id, variables }) => {
    const { data } = await request<ItemResponse<unknown>>(`${resource}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(variables),
    });
    return { data: data as never };
  },

  deleteOne: async ({ resource, id }) => {
    await request<void>(`${resource}/${id}`, { method: "DELETE" });
    return { data: { id } as never };
  },

  /** Acciones que no son CRUD, como `alerts/:id/toggle-publish`. */
  custom: async ({ url, method, payload }) => {
    const res = await request<ItemResponse<unknown> | Record<string, unknown>>(url, {
      method: method.toUpperCase(),
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    // Better Auth (auth/admin/*) no envuelve sus respuestas en `{ data }`.
    return { data: ((res as ItemResponse<unknown>)?.data ?? res) as never };
  },
};
