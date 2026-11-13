import { toSourceUrlsArray } from "./alert-schema";
import { NO_CATEGORY, toIsoDate } from "./publication-schema";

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
    publicationType: values.type ?? "tip",
    category: values.category && values.category !== NO_CATEGORY ? values.category : undefined,
    eventStartsAt: toIsoDate(values.eventStartsAt as string | null) ?? undefined,
    eventEndsAt: toIsoDate(values.eventEndsAt as string | null) ?? undefined,
    eventLocation: text(values.eventLocation).trim() || undefined,
    eventUrl: text(values.eventUrl).trim() || undefined,
    title: text(values.title),
    excerpt: text(values.summary),
    content: text(values.content),
    tags: toSourceUrlsArray(values.tags as string | string[] | null),
    sourceUrls: toSourceUrlsArray(values.sourceUrls as string | string[] | null),
  };
}
