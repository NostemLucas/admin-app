import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
import { FrameCorners } from "@/components/brand/frame-corners";

/* Las imágenes vienen del backend, cuyo dominio cambia por entorno: sin optimización de Next. */

/** Portada en el detalle. */
export function CoverFigure({ src }: { src: string }) {
  return (
    <div className="relative aspect-video border border-border">
      <FrameCorners />
      <Image src={src} alt="Portada" fill unoptimized className="object-cover" />
    </div>
  );
}

/** Miniatura en las filas de la lista. */
export function CoverThumb({ src }: { src?: string | null }) {
  return (
    <div className="relative hidden aspect-video w-16 shrink-0 items-center justify-center overflow-hidden border border-border bg-card text-muted-foreground sm:flex">
      {src ? <Image src={src} alt="" fill unoptimized sizes="64px" className="object-cover" /> : <ImageIcon aria-hidden className="size-4 opacity-50" />}
    </div>
  );
}
