import { toSourceUrlsArray } from "./alert-schema";

export const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL?.replace(/\/$/, "");

/** Lo que entiende `/vista-previa` en el portal. */
export type PreviewEntry = Record<string, unknown> & { kind: "alert" | "publication" };

type Values = Record<string, unknown>;

const text = (value: unknown) => (value == null ? "" : String(value));

/** Sirve igual para los valores del formulario y para un registro del backend. */
export function alertPreviewEntry(values: Values): PreviewEntry {
  return {
    kind: "alert",
    type: values.type,
    severity: values.severity,
    title: text(values.title),
    excerpt: text(values.executiveSummary),
    content: text(values.content),
    cveId: text(values.cveId).trim(),
    cvssScore: text(values.cvssScore),
    cvssVector: text(values.cvssVector).trim(),
    sourceUrls: toSourceUrlsArray(values.sourceUrls as string | string[] | null),
  };
}

export function publicationPreviewEntry(values: Values): PreviewEntry {
  return {
    kind: "publication",
    category: values.category,
    title: text(values.title),
    excerpt: text(values.summary),
    content: text(values.content),
    tags: toSourceUrlsArray(values.tags as string | string[] | null),
    sourceUrls: toSourceUrlsArray(values.sourceUrls as string | string[] | null),
  };
}
