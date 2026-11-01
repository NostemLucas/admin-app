import * as z from "zod";
import { toSourceUrlsArray } from "./alert-schema";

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

// Reglas de CreatePublicationDto en el backend.
export const publicationSchema = z.object({
  title: z.string().min(1, "Requerido"),
  category: z.enum(CATEGORIES),
  summary: z.string().min(10, "Mínimo 10 caracteres"),
  content: z.string().min(10, "Mínimo 10 caracteres"),
  tags: z.union([z.string(), z.array(z.string())]).nullish(),
  sourceUrls: z
    .union([z.string(), z.array(z.string())])
    .nullish()
    .refine((value) => toSourceUrlsArray(value).every(isUrl), "Cada fuente debe ser una URL válida"),
});

export type PublicationFormData = z.infer<typeof publicationSchema>;

export function toPublicationPayload(data: PublicationFormData) {
  return {
    ...data,
    tags: toSourceUrlsArray(data.tags),
    sourceUrls: toSourceUrlsArray(data.sourceUrls),
  };
}
