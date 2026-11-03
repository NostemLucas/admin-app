"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Monitor, Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BAR_ACTION } from "@/components/editor-shell";
import { PORTAL_URL, type PreviewEntry } from "@/lib/portal-preview";
import { cn } from "@/lib/utils";

const VIEWS = [
  { value: "article", label: "Artículo" },
  { value: "card", label: "Tarjeta" },
] as const;

const DEVICES = [
  { value: "desktop", label: "Escritorio", icon: Monitor },
  { value: "mobile", label: "Celular", icon: Smartphone },
] as const;

const SEGMENT = "flex h-8 items-center gap-1.5 px-3 font-mono text-xs tracking-wider uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";
const SEGMENT_ON = "bg-primary/15 text-primary-300";
const SEGMENT_OFF = "text-muted-foreground hover:text-foreground";

/** Tiempo para que el portal responda antes de avisar que no está disponible. */
const READY_TIMEOUT = 15000;

interface PortalPreviewProps {
  /** Se lee al abrir: así no vuelve a dibujarse con cada tecla. */
  getEntry: () => PreviewEntry;
  /** Imagen elegida sin subir, o la URL de la que ya tiene. */
  cover?: File | string | null;
}

/** Abre la página real del portal con los datos actuales, sin publicar nada. */
export function PortalPreview({ getEntry, cover = null }: PortalPreviewProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button type="button" variant="ghost" aria-label="Ver en el portal" className={cn("text-muted-foreground", BAR_ACTION)} onClick={() => setOpen(true)}>
        <Eye />
        <span className="hidden sm:inline">Ver en el portal</span>
      </Button>
      <DialogContent
        showCloseButton={false}
        className="flex h-dvh max-w-none flex-col gap-0 rounded-none border-0 p-0 sm:max-w-none"
      >
        {open && <PreviewFrame getEntry={getEntry} cover={cover} />}
      </DialogContent>
    </Dialog>
  );
}

function PreviewFrame({ getEntry, cover }: Required<PortalPreviewProps>) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [entry] = useState(getEntry);
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("article");
  const [device, setDevice] = useState<(typeof DEVICES)[number]["value"]>("desktop");
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(PORTAL_URL ? "loading" : "failed");

  const send = useCallback(() => {
    if (PORTAL_URL) frame.current?.contentWindow?.postMessage({ view, entry, cover }, new URL(PORTAL_URL).origin);
  }, [view, entry, cover]);

  useEffect(() => {
    if (!PORTAL_URL) return;
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.origin !== new URL(PORTAL_URL!).origin) return;
      if (event.data !== "csirt-preview-ready") return;
      setStatus("ready");
      send();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [send]);

  // Cada cambio de vista se manda a la página ya abierta; cambiar de tamaño no la recarga.
  useEffect(() => {
    if (status === "ready") send();
  }, [status, send]);

  useEffect(() => {
    const timer = setTimeout(() => setStatus((current) => (current === "loading" ? "failed" : current)), READY_TIMEOUT);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 lg:px-6">
        <div className="min-w-0">
          <DialogTitle className="truncate font-mono text-xs font-bold tracking-widest uppercase">Vista previa</DialogTitle>
          <DialogDescription className="hidden truncate text-xs md:block">Así se verá en el portal. No se publica nada.</DialogDescription>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div role="group" aria-label="Qué mostrar" className="flex border border-border">
            {VIEWS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={view === option.value}
                onClick={() => setView(option.value)}
                className={cn(SEGMENT, view === option.value ? SEGMENT_ON : SEGMENT_OFF)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Tamaño de pantalla" className="hidden border border-border md:flex">
            {DEVICES.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={device === option.value}
                aria-label={option.label}
                onClick={() => setDevice(option.value)}
                className={cn(SEGMENT, device === option.value ? SEGMENT_ON : SEGMENT_OFF)}
              >
                <option.icon aria-hidden className="size-4" />
              </button>
            ))}
          </div>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Cerrar vista previa">
              <X />
            </Button>
          </DialogClose>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 justify-center bg-black/40">
        {PORTAL_URL && status !== "failed" && (
          // Sin `allow-top-navigation` ni ventanas: el portal no puede sacar al usuario del panel.
          <iframe
            ref={frame}
            title="Vista previa en el portal"
            src={`${PORTAL_URL}/vista-previa`}
            sandbox="allow-scripts allow-same-origin"
            className={cn("h-full bg-background", device === "mobile" ? "w-[390px] border-x border-border" : "w-full")}
          />
        )}
        {status === "loading" && (
          <p className="absolute inset-0 flex items-center justify-center bg-background font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Abriendo el portal...
          </p>
        )}
        {status === "failed" && (
          <div role="alert" className="flex max-w-md flex-col justify-center gap-2 px-6 text-center">
            <p className="font-display text-xl font-bold">No se pudo abrir el portal</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {PORTAL_URL
                ? `Revisa que ${PORTAL_URL} esté en línea y tenga este panel en PANEL_ORIGIN. Tu texto sigue en el editor.`
                : "Falta configurar NEXT_PUBLIC_PORTAL_URL en el panel. Tu texto sigue en el editor."}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
