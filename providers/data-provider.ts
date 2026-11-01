import type { DataProvider, CrudSorting, CrudFilters } from "@refinedev/core";
import { getSession } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "";

interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number };
}

async function authHeaders(): Promise<HeadersInit> {
  const session = await getSession();
  return session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {};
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

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(await authHeaders()), ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Error ${res.status} en ${url}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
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

    const json = await request<PaginatedResponse<Record<string, unknown>>>(
      `${API_URL}/${resource}?${params.toString()}`,
    );

    return { data: json.data as never, total: json.meta.total };
  },

  getOne: async ({ resource, id }) => {
    const data = await request<Record<string, unknown>>(`${API_URL}/${resource}/${id}`);
    return { data: data as never };
  },

  create: async ({ resource, variables }) => {
    const data = await request<Record<string, unknown>>(`${API_URL}/${resource}`, {
      method: "POST",
      body: JSON.stringify(variables),
    });
    return { data: data as never };
  },

  update: async ({ resource, id, variables }) => {
    const data = await request<Record<string, unknown>>(`${API_URL}/${resource}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(variables),
    });
    return { data: data as never };
  },

  deleteOne: async ({ resource, id }) => {
    await request<void>(`${API_URL}/${resource}/${id}`, { method: "DELETE" });
    return { data: { id } as never };
  },
};
