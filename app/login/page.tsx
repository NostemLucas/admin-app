"use client";

import Image from "next/image";
import { useLogin } from "@refinedev/core";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const { mutate: login, isPending } = useLogin();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-zinc-950 via-[#0f1f14] to-primary/90 p-8 text-zinc-100 md:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex items-center gap-2.5">
          <Image src="/logo.png" alt="" width={30} height={30} className="object-contain" />
          <span className="text-xs font-semibold tracking-widest text-zinc-300 uppercase">AGETIC · CSIRT</span>
        </div>

        <div className="relative max-w-md">
          <Image
            src="/shield.png"
            alt=""
            width={84}
            height={84}
            className="mb-7 object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          />
          <h1 className="mb-4 text-3xl font-bold text-balance text-white md:text-4xl">
            Centro de Operaciones de Ciberseguridad
          </h1>
          <p className="max-w-[30ch] text-sm leading-relaxed text-zinc-300">
            Panel interno para gestionar alertas, avisos y publicaciones del portal nacional de respuesta a
            incidentes.
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_3px_rgba(34,197,94,0.25)]" />
          Estado de Authentik: operativo
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-background p-8">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div>
            <h2 className="mb-2 text-2xl font-bold">Iniciar sesión</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Se te va a redirigir a Authentik para autenticarte con tu cuenta institucional.
            </p>
          </div>

          <Button
            size="lg"
            className="h-[46px] w-full gap-2 text-[0.9375rem] shadow-[0_1px_2px_rgba(22,163,74,0.15),0_8px_20px_-8px_rgba(22,163,74,0.55)]"
            disabled={isPending}
            onClick={() => login({})}
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            Continuar con Authentik
          </Button>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Conexión cifrada · SSO institucional
          </div>
        </div>
      </div>
    </div>
  );
}
