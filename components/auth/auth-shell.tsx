import Image from "next/image";
import type { ReactNode } from "react";
import { CircuitTraces } from "@/components/brand/circuit-traces";
import { FrameCorners } from "@/components/brand/frame-corners";
import { GridTexture } from "@/components/brand/grid-texture";

/** Marco de las pantallas de acceso: login, 2FA y contraseñas. */
export function AuthShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="relative isolate flex flex-col justify-between gap-16 overflow-hidden border-b border-border p-8 lg:border-r lg:border-b-0 lg:p-12">
        <GridTexture className="-z-10" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_70%_45%,color-mix(in_oklab,var(--color-primary-500)_16%,transparent),transparent_60%)]"
        />
        <CircuitTraces className="inset-0 -z-10 hidden lg:block" />
        <div className="flex items-center gap-2.5">
          <Image src="/logo.png" alt="" width={32} height={32} className="object-contain" />
          <span className="font-display text-sm font-semibold">AGETIC CSIRT</span>
        </div>
        <div className="max-w-xl">
          <p className="font-display text-4xl leading-[1.02] font-bold tracking-tighter text-balance md:text-6xl">
            Centro de Operaciones de Ciberseguridad
          </p>
          <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-zinc-300">
            Panel interno para gestionar alertas, avisos y publicaciones del portal nacional de respuesta a incidentes.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <main className="relative flex w-full max-w-sm flex-col gap-6 border border-border bg-card p-8">
          <FrameCorners />
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

/** Mensaje de error de un formulario de acceso, anunciado por lectores de pantalla. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}
