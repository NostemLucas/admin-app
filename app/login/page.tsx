"use client";

import Image from "next/image";
import { useLogin } from "@refinedev/core";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { CircuitTraces } from "@/components/brand/circuit-traces";
import { FrameCorners } from "@/components/brand/frame-corners";
import { GridTexture } from "@/components/brand/grid-texture";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const { mutate: login, isPending } = useLogin();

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
          <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-tighter text-balance md:text-6xl">
            Centro de Operaciones de Ciberseguridad
          </h1>
          <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-zinc-300">
            Panel interno para gestionar alertas, avisos y publicaciones del portal nacional de respuesta a incidentes.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <main className="relative flex w-full max-w-sm flex-col gap-6 border border-border bg-card p-8">
          <FrameCorners />
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-2xl font-bold tracking-tight">Iniciar sesión</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Se te va a redirigir a Authentik para autenticarte con tu cuenta institucional.
            </p>
          </div>
          <Button className="h-11 w-full" disabled={isPending} onClick={() => login({})}>
            {isPending ? <Loader2 className="animate-spin" /> : <ArrowRight />}
            Continuar con Authentik
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden className="size-3.5 shrink-0" />
            Conexión cifrada · SSO institucional
          </p>
        </main>
      </div>
    </div>
  );
}
