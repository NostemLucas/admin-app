import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { FrameCorners } from "@/components/brand/frame-corners";

interface PortalPreviewProps {
  label: string;
  labelClass?: string;
  title?: string;
  titlePlaceholder: string;
  excerpt?: string;
  excerptPlaceholder: string;
  details?: ReactNode;
  footer: ReactNode;
}

/** La tarjeta del listado del portal, sin la imagen, actualizada mientras se escribe. */
export function PortalPreview({ label, labelClass, title, titlePlaceholder, excerpt, excerptPlaceholder, details, footer }: PortalPreviewProps) {
  return (
    <aside aria-label="Vista en el portal" className="relative bg-background/70 p-4">
      <FrameCorners />
      <p className="mb-3 font-mono text-xs tracking-widest text-primary-400 uppercase">Vista en el portal</p>
      <div className="flex flex-col gap-2 rounded-sm border border-border bg-card p-4">
        <p className={`font-mono text-xs tracking-widest uppercase ${labelClass ?? "text-primary-400"}`}>{label}</p>
        <p className={`line-clamp-2 font-display font-bold tracking-tight break-words ${title ? "" : "text-muted-foreground"}`}>
          {title || titlePlaceholder}
        </p>
        {details}
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{excerpt || excerptPlaceholder}</p>
        <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
          <span>{footer}</span>
          <span className="flex items-center gap-1 text-foreground">
            Leer
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </span>
        </div>
      </div>
    </aside>
  );
}
