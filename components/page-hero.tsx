import type { CSSProperties, ReactNode } from "react";
import { CircuitTraces } from "@/components/brand/circuit-traces";
import { GridTexture } from "@/components/brand/grid-texture";

interface PageHeroProps {
  children: ReactNode;
  /** Columna derecha, alineada con el panel de propiedades. */
  side?: ReactNode;
  /** Franja inferior a todo el ancho. */
  rail?: ReactNode;
  /** Color del resplandor: la severidad en alertas, el verde de marca en lo demás. */
  glow?: string;
}

/** Cabecera de página con la rejilla, el resplandor y las trazas del portal. */
export function PageHero({ children, side, rail, glow = "#0bbd50" }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border" style={{ "--hero-glow": glow } as CSSProperties}>
      <GridTexture className="-z-10" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_40%,color-mix(in_oklab,var(--hero-glow)_16%,transparent),transparent_58%)] transition-colors duration-500"
      />
      <CircuitTraces className="inset-y-0 right-0 -z-10 hidden w-[44rem] opacity-60 lg:block" />
      <div className="grid gap-x-10 gap-y-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-8 lg:py-10">
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
        {side && <div className="min-w-0">{side}</div>}
      </div>
      {rail}
    </section>
  );
}

/** Línea mono sobre el título: separa sus partes con el rombo del portal. */
export function HeroMeta({ items }: { items: ReactNode[] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-widest text-zinc-300 uppercase">
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-3">
          {index > 0 && <span aria-hidden="true" className="size-1 rotate-45 bg-primary-500" />}
          {item}
        </span>
      ))}
    </p>
  );
}

export const totalLabel = (total: number) => `${total} ${total === 1 ? "registro" : "registros"}`;
