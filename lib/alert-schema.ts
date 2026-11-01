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
  { label: "Publicada", value: "published" },
  { label: "Borrador", value: "draft" },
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

export const alertSchema = z.object({
  type: z.enum(["alert", "advisory"]),
  title: z.string().min(1, "Requerido"),
  severity: z.enum(SEVERITIES),
  cveId: z.string().optional(),
  cvssScore: z.coerce.number().min(0).max(10).optional(),
  cvssVector: z.string().optional(),
  executiveSummary: z.string().min(1, "Requerido"),
  content: z.string().min(1, "Requerido"),
  sourceUrls: z.string().optional(),
});

export type AlertFormData = z.infer<typeof alertSchema>;

export function toSourceUrlsArray(value?: string): string[] {
  return value
    ? value
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean)
    : [];
}
