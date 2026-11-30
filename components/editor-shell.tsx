"use client";

import { useEffect, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Info, ShieldAlert } from "lucide-react";
import { FrameCorners } from "@/components/brand/frame-corners";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SeverityMeter, StatusTag } from "@/components/status-tag";
import { ALERT_TYPES, SEVERITY_META, SEVERITY_OPTIONS } from "@/lib/alert-schema";
import { cn } from "@/lib/utils";

/** Texto de las acciones secundarias de la barra, igual que el del botón principal. */
export const BAR_ACTION = "font-mono text-xs tracking-widest uppercase";

interface PageBarProps {
  title: string;
  /** Sección a la que vuelve la miga de pan; una página de sección no la lleva. */
  parent?: { label: string; href: string };
  status?: string;
  children?: ReactNode;
}

/** Barra de cada página, a la altura de la cabecera del menú. Fija: las acciones quedan siempre a mano. */
export function PageBar({ title, parent, status, children }: PageBarProps) {
  return (
    <div className="sticky top-12 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:top-0 lg:px-8">
      <div className="flex min-w-0 items-center gap-2 font-mono text-xs tracking-widest uppercase">
        {parent && (
          <>
            <Link
              href={parent.href}
              aria-label={`Volver a ${parent.label}`}
              className="-m-1 rounded-sm p-1 text-muted-foreground transition-colors outline-none hover:text-primary-300 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden className="size-4 sm:hidden" />
              <span className="hidden sm:inline">{parent.label}</span>
            </Link>
            <span aria-hidden className="hidden size-1 rotate-45 bg-primary-500 sm:inline" />
          </>
        )}
        <h1 className="truncate font-bold">{title}</h1>
      </div>
      {status && (
        <span className="hidden border-l border-border pl-3 sm:inline-flex">
          <StatusTag value={status} />
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

interface EditorBarProps {
  section: string;
  href: string;
  title: string;
  status?: string;
  saving: boolean;
  submitLabel: string;
  /** Hay cambios sin guardar: se avisa aquí y al cerrar la pestaña. */
  dirty: boolean;
  preview: ReactNode;
  /** Botón Publicar (solo al editar un registro guardado). */
  publish?: ReactNode;
}

/** Ctrl/Cmd+S guarda, en vez de abrir el diálogo de guardar del navegador. */
export function saveOnShortcut(event: KeyboardEvent<HTMLFormElement>) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    event.currentTarget.requestSubmit();
  }
}

export function EditorBar({ section, href, title, status = "draft", saving, submitLabel, dirty, preview, publish }: EditorBarProps) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <PageBar title={title} parent={{ label: section, href }} status={status}>
      {dirty && <span className="hidden font-mono text-xs tracking-widest text-amber-400 uppercase lg:inline">Sin guardar</span>}
      {preview}
      <Button variant="ghost" className={cn("hidden text-muted-foreground sm:inline-flex", BAR_ACTION)} asChild>
        <Link href={href}>Cancelar</Link>
      </Button>
      <Button type="submit" variant={publish ? "outline" : "default"} disabled={saving}>
        {saving ? "Guardando..." : submitLabel}
      </Button>
      {publish}
    </PageBar>
  );
}

/** Documento a la izquierda; propiedades a la derecha, a todo lo alto de la página. */
export function EditorColumns({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_calc(20rem+4.5rem)]">
      <div className="flex min-w-0 flex-col gap-4 px-4 py-6 lg:px-8">{main}</div>
      <aside className="flex min-w-0 flex-col border-t border-border bg-card/40 px-4 lg:border-t-0 lg:border-l lg:pr-8 lg:pl-10">{aside}</aside>
    </div>
  );
}

export function PanelSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-border py-5 last:border-b-0">
      <h2 className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-muted-foreground uppercase">
        <span aria-hidden="true" className="size-1 rotate-45 bg-primary-500" />
        {label}
      </h2>
      {children}
    </section>
  );
}

/** Etiqueta de un campo dentro del panel lateral. */
export const PANEL_LABEL = "text-xs font-normal text-muted-foreground";

const TITLE_CLASS = "font-display leading-[1.08] font-bold tracking-tight";

/** El título se escribe como encabezado del documento, no como un campo más. */
export function TitleInput({ className, onKeyDown, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={1}
      onKeyDown={(event) => {
        // Un título largo crece a varias líneas, pero sigue siendo un solo párrafo.
        if (event.key === "Enter") event.preventDefault();
        onKeyDown?.(event);
      }}
      className={cn(
        TITLE_CLASS,
        "text-3xl md:text-4xl field-sizing-content w-full resize-none bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** El mismo título en las páginas de solo lectura. */
export function HeroTitle({ children }: { children: ReactNode }) {
  return <h2 className={cn(TITLE_CLASS, "text-4xl text-balance break-words md:text-5xl")}>{children}</h2>;
}

export function SummaryInput({ className, value, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={2}
      value={value ?? ""}
      className={cn(
        "field-sizing-content w-full max-w-3xl resize-none bg-transparent text-base leading-relaxed text-zinc-300 outline-none placeholder:text-muted-foreground focus:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

interface PropertyOption {
  value: string;
  label: string;
}

interface PropertySelectProps {
  label: string;
  value?: string;
  options: readonly PropertyOption[];
  onChange: (value: string) => void;
}

export function SourcesInput({ value, ...props }: Omit<ComponentProps<"textarea">, "value"> & { value?: string | string[] | null }) {
  return (
    <textarea
      rows={2}
      placeholder={"https://...\nhttps://..."}
      value={Array.isArray(value) ? value.join("\n") : (value ?? "")}
      className="field-sizing-content min-h-16 w-full resize-none rounded-sm border border-input bg-transparent px-3 py-2 font-mono text-xs leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      {...props}
    />
  );
}

export function PropertySelect({ label, value, options, onChange }: PropertySelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={PANEL_LABEL}>{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const TYPE_ICON: Record<string, typeof Info> = { alert: ShieldAlert, advisory: Info };

interface TypeOption {
  label: string;
  hint: string;
  value: string;
}

/** Radios nativos: el teclado y los lectores de pantalla funcionan sin código extra. */
export function TypeChoice({
  value,
  onChange,
  options = ALERT_TYPES,
  icons = TYPE_ICON,
  className = "grid-cols-2",
}: {
  value?: string;
  onChange: (value: string) => void;
  options?: readonly TypeOption[];
  icons?: Record<string, typeof Info>;
  className?: string;
}) {
  return (
    <fieldset className={cn("grid gap-2", className)}>
      <legend className="sr-only">Tipo</legend>
      {options.map((option) => {
        const selected = option.value === value;
        const Icon = icons[option.value];
        return (
          <label
            key={option.value}
            className={cn(
              "relative flex cursor-pointer flex-col gap-1.5 border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
              selected ? "border-primary/40 bg-primary/10" : "border-border text-muted-foreground hover:bg-white/[0.03] hover:text-foreground",
            )}
          >
            <input type="radio" name="type" value={option.value} checked={selected} onChange={() => onChange(option.value)} className="sr-only" />
            {selected && <FrameCorners className="size-2" />}
            <Icon aria-hidden className={cn("size-4", selected && "text-primary-400")} />
            <span className="font-mono text-xs font-bold tracking-widest uppercase">{option.label}</span>
            <span className="text-xs leading-snug text-muted-foreground">{option.hint}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function SeverityChoice({ value, onChange }: { value?: string; onChange: (value: string) => void }) {
  return (
    <fieldset className="flex flex-col gap-0.5">
      <legend className="sr-only">Severidad</legend>
      {SEVERITY_OPTIONS.map((option) => {
        const selected = option.value === value;
        const ring = SEVERITY_META[option.value].ring;
        return (
          <label
            key={option.value}
            style={selected ? { backgroundColor: `color-mix(in oklab, ${ring} 12%, transparent)` } : undefined}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-sm px-2.5 py-2 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
              !selected && "hover:bg-white/[0.03]",
            )}
          >
            <input type="radio" name="severity" value={option.value} checked={selected} onChange={() => onChange(option.value)} className="sr-only" />
            <span className={cn("font-mono text-xs tracking-widest uppercase", selected ? SEVERITY_META[option.value].text : "text-muted-foreground")}>
              {option.label}
            </span>
            <SeverityMeter value={option.value} className="ml-auto" />
            <Check aria-hidden className={cn("size-3.5", selected ? "text-foreground" : "invisible")} />
          </label>
        );
      })}
    </fieldset>
  );
}
