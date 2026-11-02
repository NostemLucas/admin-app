"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useInvalidate, useNotification, type BaseKey, type HttpError } from "@refinedev/core";
import { ImagePlus, Loader2 } from "lucide-react";
import { request } from "@/lib/api-client";
import { cn } from "@/lib/utils";

/** Los límites de `@UploadImage` en el backend; aquí se avisa antes de subir. */
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

const FRAME = "flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed p-4 text-center";

/** Antes de guardar no hay registro al que asociar la imagen. */
export function CoverPlaceholder() {
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <ImagePlus aria-hidden className="size-4 shrink-0" />
      Guarda el borrador para subir la portada.
    </p>
  );
}

interface CoverUploadProps {
  resource: string;
  id: BaseKey;
  currentUrl?: string | null;
  /** Ruta y campo del formulario en el backend: `cover` en publicaciones, `thumbnail` en alertas. */
  field?: "cover" | "thumbnail";
}

export function CoverUpload({ resource, id, currentUrl, field = "cover" }: CoverUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { open } = useNotification();
  const invalidate = useInvalidate();

  function notifyError(message: string, description?: string) {
    open?.({ type: "error", message, description });
  }

  async function upload(file: File) {
    if (!ACCEPTED.includes(file.type)) return notifyError("Formato no admitido", "Usa JPG, PNG o WebP.");
    if (file.size > MAX_BYTES) return notifyError("Imagen muy pesada", "El máximo es 5 MB.");

    const body = new FormData();
    body.append(field, file);
    setUploading(true);
    try {
      await request(`${resource}/${id}/${field}`, { method: "POST", body });
      open?.({ type: "success", message: "Portada actualizada" });
      invalidate({ resource, id, invalidates: ["list", "detail"] });
    } catch (error) {
      notifyError("No se pudo subir la portada", (error as HttpError).message);
    } finally {
      setUploading(false);
    }
  }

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
          if (file) void upload(file);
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
          if (file) void upload(file);
        }}
        className={cn(
          FRAME,
          "relative overflow-hidden border-input text-muted-foreground transition-colors outline-none hover:border-primary hover:text-foreground focus-visible:border-primary disabled:opacity-60",
        )}
      >
        {/* Viene del backend, cuyo dominio cambia por entorno: sin optimización de Next. */}
        {currentUrl && <Image src={currentUrl} alt="Portada actual" fill unoptimized className="object-cover" />}
        {uploading ? (
          <Loader2 aria-hidden className="size-5 animate-spin" />
        ) : (
          !currentUrl && <ImagePlus aria-hidden className="size-5" />
        )}
        {!currentUrl && <span className="text-xs font-medium">Arrastra una imagen o haz clic</span>}
        {currentUrl && <span className="sr-only">Cambiar portada</span>}
      </button>
      <p className="text-xs text-muted-foreground">
        {currentUrl ? "Haz clic en la imagen para cambiarla. " : "Sin portada, el portal usa su imagen por defecto. "}
        JPG, PNG o WebP, hasta 5 MB.
      </p>
    </div>
  );
}
