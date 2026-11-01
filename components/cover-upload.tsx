"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useInvalidate, useNotification, type BaseKey, type HttpError } from "@refinedev/core";
import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { request } from "@/lib/api-client";

/** Los límites de `@UploadImage` en el backend; aquí se avisa antes de subir. */
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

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
    <div className="flex flex-col gap-3">
      {currentUrl ? (
        <div className="relative aspect-video overflow-hidden rounded-lg border">
          {/* Viene del backend, cuyo dominio cambia por entorno: sin optimización de Next. */}
          <Image src={currentUrl} alt="Portada actual" fill unoptimized className="object-cover" />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Sin portada. El portal usará su imagen por defecto.</p>
      )}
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
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => input.current?.click()}>
        {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
        {currentUrl ? "Cambiar portada" : "Subir portada"}
      </Button>
      <p className="text-xs text-muted-foreground">JPG, PNG o WebP, hasta 5 MB.</p>
    </div>
  );
}
