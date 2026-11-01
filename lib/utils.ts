import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const DATE_FORMAT = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" });

export function formatDate(iso?: string | null) {
  return iso ? DATE_FORMAT.format(new Date(iso)) : null;
}
