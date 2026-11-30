"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sessionAction, type ApiError } from "@/lib/api-client";

const MIN_LENGTH = 12;

/** Destino del enlace del correo: `/restablecer?token=…`. También sirve para la primera contraseña de una invitación. */
function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password") ?? "");
    if (newPassword !== form.get("confirm")) return setError("Las contraseñas no coinciden.");
    setPending(true);
    setError(null);
    try {
      await sessionAction("reset", { token, newPassword });
      setDone(true);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setPending(false);
    }
  }

  if (!token) {
    return (
      <AuthShell title="Enlace inválido" description="El enlace está incompleto. Pide uno nuevo.">
        <Link href="/recuperar" className="text-sm text-primary hover:underline">
          Pedir un enlace nuevo
        </Link>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title="Contraseña guardada" description="Ya puedes iniciar sesión con tu contraseña nueva.">
        <Button asChild className="h-11 w-full">
          <Link href="/login">Iniciar sesión</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Elige tu contraseña" description={`Al menos ${MIN_LENGTH} caracteres. Una frase larga es más segura y fácil de recordar.`}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Contraseña nueva</Label>
          <Input id="password" name="password" type="password" required minLength={MIN_LENGTH} autoComplete="new-password" autoFocus className="h-11" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm">Repite la contraseña</Label>
          <Input id="confirm" name="confirm" type="password" required minLength={MIN_LENGTH} autoComplete="new-password" className="h-11" />
        </div>
        <FormError message={error} />
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <KeyRound />}
          Guardar contraseña
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
