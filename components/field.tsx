import type { ReactNode } from "react";

/** Una propiedad de solo lectura en el panel lateral: etiqueta a la izquierda, valor a la derecha. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="text-sm break-words">{children}</div>
    </div>
  );
}
