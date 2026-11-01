import * as z from "zod";

export const ALERT_TYPES = [
  { label: "Alerta (exploit activo)", value: "alert" },
  { label: "Aviso (sin exploit conocido)", value: "advisory" },
] as const;

export const SEVERITIES = ["critical", "high", "medium", "low", "informational"] as const;

export const SEVERITY_OPTIONS = [
  { label: "Crítica", value: "critical" },
  { label: "Alta", value: "high" },
  { label: "Media", value: "medium" },
  { label: "Baja", value: "low" },
  { label: "Informativa", value: "informational" },
];

export const STATUS_OPTIONS = [
  { label: "Borrador", value: "draft" },
  { label: "Publicada", value: "published" },
];

export const SEVERITY_CLASS: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive",
  high: "bg-destructive/10 text-destructive",
  medium: "bg-amber-500/10 text-amber-700",
  low: "bg-muted text-muted-foreground",
  informational: "bg-muted text-muted-foreground",
};

export const STATUS_CLASS: Record<string, string> = {
  published: "bg-primary/10 text-primary",
  draft: "bg-muted text-muted-foreground",
};

const isUrl = (value: string) => z.string().url().safeParse(value).success;

/** Las fuentes se editan como texto separado por comas, pero el backend las guarda como lista. */
export function toSourceUrlsArray(value?: string | string[] | null): string[] {
  if (Array.isArray(value)) return value;
  return value
    ? value
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean)
    : [];
}

// Misma regla que CreateAlertDto en el backend.
const CVSS_VECTOR = /^CVSS:(3\.1|4\.0)(\/[A-Za-z]+:[A-Za-z]+)+$/;

// Los campos opcionales llegan del backend como `null`: tienen que validar igual o no
// se podría guardar un aviso sin CVE.
export const alertSchema = z
  .object({
    type: z.enum(["alert", "advisory"]),
    title: z.string().min(1, "Requerido"),
    severity: z.enum(SEVERITIES),
    cveId: z.string().nullish(),
    // Se valida como viene del input o del backend (texto o número); `toAlertPayload` la convierte.
    cvssScore: z
      .union([z.string(), z.number()])
      .nullish()
      .refine(
        (value) => value == null || value === "" || (Number(value) >= 0 && Number(value) <= 10),
        "Debe estar entre 0 y 10",
      ),
    cvssVector: z
      .string()
      .nullish()
      .refine((value) => !value?.trim() || CVSS_VECTOR.test(value.trim()), "Debe ser un vector CVSS 3.1 o 4.0"),
    executiveSummary: z.string().min(1, "Requerido"),
    content: z.string().min(1, "Requerido"),
    sourceUrls: z
      .union([z.string(), z.array(z.string())])
      .nullish()
      .refine((value) => toSourceUrlsArray(value).every(isUrl), "Cada fuente debe ser una URL válida"),
  })
  // El backend exige CVE y CVSS solo a las alertas; los avisos no los llevan.
  .superRefine((data, ctx) => {
    if (data.type !== "alert") return;
    if (!data.cveId?.trim()) {
      ctx.addIssue({ code: "custom", path: ["cveId"], message: "Requerido para una alerta" });
    }
    if (data.cvssScore == null || data.cvssScore === "") {
      ctx.addIssue({ code: "custom", path: ["cvssScore"], message: "Requerido para una alerta" });
    }
  });

export type AlertFormData = z.infer<typeof alertSchema>;

/** Lo que se envía al backend: los opcionales vacíos van como `null` para poder limpiarlos. */
export function toAlertPayload(data: AlertFormData) {
  return {
    ...data,
    cveId: data.cveId?.trim() || null,
    // Vacío no es 0: una alerta sin puntaje no debe guardarse con CVSS 0.
    cvssScore: data.cvssScore == null || data.cvssScore === "" ? null : Number(data.cvssScore),
    cvssVector: data.cvssVector?.trim() || null,
    sourceUrls: toSourceUrlsArray(data.sourceUrls),
  };
}
