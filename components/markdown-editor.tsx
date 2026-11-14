"use client";

import { useRef, useState } from "react";
import MDEditor, {
  commands,
  type ICommand,
  type PreviewType,
  type TextAreaTextApi,
} from "@uiw/react-md-editor";
import { useNotification, type BaseKey, type HttpError } from "@refinedev/core";
import { GalleryHorizontal, Heading2, Heading3, ImagePlus, LayoutGrid } from "lucide-react";
import { PortalProse } from "@/components/portal-prose";
import { useIsMobile } from "@/hooks/use-mobile";
import { request } from "@/lib/api-client";

/** Los límites de `@UploadImage` en el backend, como en la portada. */
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

type ImageKind = "image" | "carousel" | "gallery";

const IMAGE_COMMANDS: {
  kind: ImageKind;
  label: string;
  icon: typeof ImagePlus;
}[] = [
  { kind: "image", label: "Insertar imagen", icon: ImagePlus },
  { kind: "carousel", label: "Insertar carrusel", icon: GalleryHorizontal },
  { kind: "gallery", label: "Insertar galería", icon: LayoutGrid },
];

const BLOCK_NAME = { carousel: "carrusel", gallery: "galeria" } as const;

/** El texto que se inserta: una imagen suelta o un bloque que el portal muestra como carrusel o galería. */
function snippet(kind: ImageKind, urls: string[]) {
  const lines = urls.map((url) => `![Describe la imagen](${url})`);
  return kind === "image"
    ? `\n${lines.join("\n\n")}\n`
    : `\n:::${BLOCK_NAME[kind]}\n${lines.join("\n")}\n:::\n`;
}

// Solo lo que se usa al redactar.
const TOOLBAR = [
  { ...commands.title2, icon: <Heading2 size={16} aria-hidden /> },
  { ...commands.title3, icon: <Heading3 size={16} aria-hidden /> },
  commands.bold,
  commands.italic,
  commands.divider,
  commands.unorderedListCommand,
  commands.orderedListCommand,
  commands.quote,
  commands.divider,
  commands.link,
  commands.code,
  commands.codeBlock,
  commands.table,
  commands.hr,
];

const MODES: { command: ICommand; value: PreviewType; label: string }[] = [
  { command: commands.codeEdit, value: "edit", label: "Escribir" },
  { command: commands.codeLive, value: "live", label: "Dividido" },
  { command: commands.codePreview, value: "preview", label: "Vista previa" },
];

export interface ImageUploadTarget {
  resource: "publications" | "alerts";
  /** Sin id (registro aún sin guardar) no hay dónde subir. */
  id?: BaseKey;
}

interface MarkdownEditorProps {
  value?: string;
  onChange?: (value?: string) => void;
  uploadTo?: ImageUploadTarget;
}

export default function MarkdownEditor({ value, onChange, uploadTo }: MarkdownEditorProps) {
  const [mode, setMode] = useState<PreviewType>("edit");
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const isMobile = useIsMobile();
  const { open } = useNotification();
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<{ kind: ImageKind; api: TextAreaTextApi } | null>(null);

  async function uploadAll(files: File[]) {
    const target = pending.current;
    if (!target || !uploadTo?.id) return;
    const invalid = files.find((file) => !ACCEPTED.includes(file.type) || file.size > MAX_BYTES);
    if (invalid) {
      open?.({
        type: "error",
        message: "Imagen no admitida",
        description: `«${invalid.name}»: usa JPG, PNG o WebP de hasta 5 MB.`,
      });
      return;
    }
    const urls: string[] = [];
    setProgress({ done: 0, total: files.length });
    try {
      for (const file of files) {
        const body = new FormData();
        body.append("image", file);
        const res = await request<{ data?: { url?: string }; url?: string }>(
          `${uploadTo.resource}/${uploadTo.id}/content-images`,
          {
            method: "POST",
            body,
          },
        );
        const url = res.data?.url ?? res.url;
        if (!url)
          throw {
            message: "El backend no devolvió la dirección de la imagen",
            statusCode: 502,
          } satisfies HttpError;
        urls.push(url);
        setProgress({ done: urls.length, total: files.length });
      }
    } catch (error) {
      open?.({
        type: "error",
        message: "No se pudo subir la imagen",
        description: (error as HttpError).message,
      });
    } finally {
      setProgress(null);
    }
    // Lo que sí subió se inserta igual: si se borra del texto, el backend lo limpia al guardar.
    if (urls.length > 0) target.api.replaceSelection(snippet(target.kind, urls));
  }

  const imageCommands = uploadTo
    ? IMAGE_COMMANDS.map(({ kind, label, icon: Icon }): ICommand => ({
        name: kind,
        keyCommand: kind,
        icon: <Icon size={16} aria-hidden />,
        buttonProps: {
          "aria-label": label,
          title: label,
          disabled: progress !== null,
        },
        execute: (_state, api) => {
          if (uploadTo.id == null) {
            open?.({
              type: "error",
              message: "Guarda el borrador primero",
              description: "Las imágenes se suben a un registro ya guardado.",
            });
            return;
          }
          pending.current = { kind, api };
          if (!input.current) return;
          input.current.multiple = kind !== "image";
          input.current.click();
        },
      }))
    : [];

  // Dos columnas no caben en un celular.
  const modeCommands = MODES.filter((option) => !isMobile || option.value !== "live").map(
    (option): ICommand => ({
      ...option.command,
      icon: <span className="font-mono text-xs tracking-wider uppercase">{option.label}</span>,
      buttonProps: {
        "aria-label": option.label,
        "aria-pressed": mode === option.value,
      },
      execute: () => setMode(option.value),
    }),
  );

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) void uploadAll(files);
        }}
      />
      <p aria-live="polite" className="sr-only">
        {progress ? `Subiendo ${progress.done + 1} de ${progress.total}` : ""}
      </p>
      {progress && (
        <div className="border-b border-border px-3 py-2 font-mono text-xs tracking-wider text-muted-foreground uppercase">
          Subiendo imagen {Math.min(progress.done + 1, progress.total)} de {progress.total}…
        </div>
      )}
      <MDEditor
        value={value}
        onChange={onChange}
        height={520}
        preview={mode}
        commands={
          imageCommands.length > 0 ? [...TOOLBAR, commands.divider, ...imageCommands] : TOOLBAR
        }
        extraCommands={[...modeCommands, commands.divider, commands.fullscreen]}
        components={{ preview: (source) => <PortalProse source={source} /> }}
        visibleDragbar={false}
        textareaProps={{
          placeholder: "Escribe el contenido...",
          "aria-label": "Contenido",
        }}
      />
    </>
  );
}
