"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useInvalidate, useNotification, type BaseKey, type HttpError } from "@refinedev/core";
import { ImagePlus, Loader2 } from "lucide-react";
import { FrameCorners } from "@/components/brand/frame-corners";
import { request } from "@/lib/api-client";

/** Los límites de `@UploadImage` en el backend; aquí se avisa antes de subir. */
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

/**
 * El backend guarda la imagen en un registro existente. Al crear se guarda en memoria y
 * se sube después del primer guardado; al editar se sube en cuanto se elige.
 * `field` es la ruta y el campo: `cover` en publicaciones, `thumbnail` en alertas.
 */
export function useCover(resource: string, field: "cover" | "thumbnail", id?: BaseKey) {
  const [pending, setPending] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const { open } = useNotification();
  const invalidate = useInvalidate();

  async function upload(file: File, target: BaseKey) {
    const body = new FormData();
    body.append(field, file);
    setUploading(true);
    try {
      await request(`${resource}/${target}/${field}`, { method: "POST", body });
      open?.({ type: "success", message: "Portada actualizada" });
      invalidate({ resource, id: target, invalidates: ["list", "detail"] });
    } catch (error) {
      open?.({ type: "error", message: "No se pudo subir la portada", description: (error as HttpError).message });
    } finally {
      setUploading(false);
    }
  }

  function choose(file: File) {
    if (!ACCEPTED.includes(file.type)) return open?.({ type: "error", message: "Formato no admitido", description: "Usa JPG, PNG o WebP." });
    if (file.size > MAX_BYTES) return open?.({ type: "error", message: "Imagen muy pesada", description: "El máximo es 5 MB." });
    if (id != null) void upload(file, id);
    else setPending(file);
  }

  return { pending, uploading, choose, upload, clear: () => setPending(null) };
}

interface CoverUploadProps {
  cover: ReturnType<typeof useCover>;
  currentUrl?: string | null;
  /** Color de la marca de la esquina, como en la tarjeta del portal. */
  ring?: string;
}

export function CoverUpload({ cover, currentUrl, ring = "#0bbd50" }: CoverUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const { pending, uploading, choose, clear } = cover;
  const pendingUrl = useMemo(() => (pending ? URL.createObjectURL(pending) : null), [pending]);
  useEffect(() => () => {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl);
  }, [pendingUrl]);
  const src = pendingUrl ?? currentUrl;

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={input}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        aria-label="Elegir imagen de portada"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) choose(file);
        }}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (file) choose(file);
        }}
        className="group relative flex aspect-video w-full flex-col items-center justify-center gap-2 overflow-hidden border border-border bg-card/70 p-4 text-center text-muted-foreground transition-colors outline-none hover:border-primary-500/45 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {src && <Image src={src} alt="" fill unoptimized className="object-cover" />}
        <FrameCorners />
        <span aria-hidden="true" className="absolute top-0 right-0 flex size-7 items-center justify-center border-b border-l border-white/15 bg-background/70">
          <span className="size-2 rotate-45" style={{ backgroundColor: ring }} />
        </span>
        {uploading ? (
          <Loader2 aria-hidden className="relative size-5 animate-spin" />
        ) : src ? (
          <span className="absolute inset-x-0 bottom-0 bg-background/80 py-1.5 font-mono text-xs tracking-widest text-foreground uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            Cambiar portada
          </span>
        ) : (
          <>
            <ImagePlus aria-hidden className="size-5" />
            <span className="font-mono text-xs tracking-widest uppercase">Agregar portada</span>
            <span className="text-xs">Arrastra una imagen o haz clic</span>
          </>
        )}
      </button>
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <p>{pending ? "Se subirá al guardar." : src ? "JPG, PNG o WebP, hasta 5 MB." : "Sin imagen, el portal crea una con el título."}</p>
        {pending && (
          <button type="button" onClick={clear} className="shrink-0 underline-offset-2 hover:text-foreground hover:underline">
            Quitar
          </button>
        )}
      </div>
    </div>
  );
}
