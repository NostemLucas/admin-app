import * as z from "zod";
import { toSourceUrlsArray } from "./alert-schema";

/** Los mismos nombres que el portal público (`TYPE_LABEL`). */
export const PUBLICATION_TYPES = [
  { label: "Ciberconsejo", hint: "Orientación por tema", value: "tip" },
  { label: "Evento", hint: "Congreso, taller, charla", value: "event" },
  { label: "Noticia", hint: "Comunicado o novedad", value: "news" },
] as const;

export type PublicationType = (typeof PUBLICATION_TYPES)[number]["value"];

/** El select no admite valor vacío: «sin tema» viaja como `null`. */
export const NO_CATEGORY = "none";

/** Los mismos nombres que muestra el portal público (`CATEGORY_LABEL`). */
export const CATEGORY_OPTIONS = [
  { label: "Phishing", value: "phishing" },
  { label: "Malware", value: "malware" },
  { label: "Ransomware", value: "ransomware" },
  { label: "Ingeniería Social", value: "social_engineering" },
  { label: "Contraseñas", value: "passwords" },
  { label: "Actualizaciones", value: "updates" },
  { label: "Redes", value: "networks" },
  { label: "Dispositivos", value: "devices" },
  { label: "General", value: "other" },
] as const;

const CATEGORIES = [
  "phishing",
  "malware",
  "ransomware",
  "social_engineering",
  "passwords",
  "updates",
  "networks",
  "devices",
  "other",
] as const;

const isUrl = (value: string) => z.string().url().safeParse(value).success;

/** Bolivia está en UTC−4 todo el año (sin horario de verano). */
const LA_PAZ_OFFSET = "-04:00";
const LOCAL_INPUT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Para `<input type="datetime-local">`: acepta lo que escribe la persona o el ISO del backend. */
export function toLocalInput(value?: string | null): string {
  if (!value) return "";
  if (LOCAL_INPUT.test(value)) return value;
  const time = Date.parse(value);
  return Number.isNaN(time) ? "" : new Date(time - 4 * 3_600_000).toISOString().slice(0, 16);
}

/** De vuelta a ISO con la zona de Bolivia, para el backend y la vista previa. */
export function toIsoDate(value?: string | null): string | null {
  if (!value) return null;
  return LOCAL_INPUT.test(value) ? `${value}:00${LA_PAZ_OFFSET}` : value;
}

const optionalText = z.string().nullish();

// Reglas de CreatePublicationDto y resolvePublicationKind en el backend.
export const publicationSchema = z
  .object({
    title: z.string().min(1, "Requerido"),
    type: z.enum(["tip", "event", "news"]),
    category: z.enum([...CATEGORIES, NO_CATEGORY]).nullish(),
    summary: z.string().min(10, "Mínimo 10 caracteres"),
    content: z.string().min(10, "Mínimo 10 caracteres"),
    tags: z.union([z.string(), z.array(z.string())]).nullish(),
    sourceUrls: z
      .union([z.string(), z.array(z.string())])
      .nullish()
      .refine((value) => toSourceUrlsArray(value).every(isUrl), "Cada fuente debe ser una URL válida"),
    eventStartsAt: optionalText,
    eventEndsAt: optionalText,
    eventLocation: z.string().max(300, "Máximo 300 caracteres").nullish(),
    eventUrl: optionalText.refine((value) => !value || isUrl(value), "Debe ser una URL válida"),
  })
  .superRefine((data, ctx) => {
    if (data.type === "tip" && (!data.category || data.category === NO_CATEGORY)) {
      ctx.addIssue({ code: "custom", path: ["category"], message: "Los ciberconsejos necesitan un tema" });
    }
    if (data.type !== "event") return;
    const startsAt = toIsoDate(data.eventStartsAt);
    const endsAt = toIsoDate(data.eventEndsAt);
    if (!startsAt) {
      ctx.addIssue({ code: "custom", path: ["eventStartsAt"], message: "Requerido para eventos" });
    } else if (endsAt && Date.parse(endsAt) < Date.parse(startsAt)) {
      ctx.addIssue({ code: "custom", path: ["eventEndsAt"], message: "No puede ser anterior al inicio" });
    }
  });

export type PublicationFormData = z.infer<typeof publicationSchema>;

export function toPublicationPayload(data: PublicationFormData) {
  const isEvent = data.type === "event";
  return {
    title: data.title,
    type: data.type,
    category: data.category && data.category !== NO_CATEGORY ? data.category : null,
    summary: data.summary,
    content: data.content,
    tags: toSourceUrlsArray(data.tags),
    sourceUrls: toSourceUrlsArray(data.sourceUrls),
    eventStartsAt: isEvent ? toIsoDate(data.eventStartsAt) : null,
    eventEndsAt: isEvent ? toIsoDate(data.eventEndsAt) : null,
    eventLocation: isEvent ? data.eventLocation?.trim() || null : null,
    eventUrl: isEvent ? data.eventUrl?.trim() || null : null,
  };
}
