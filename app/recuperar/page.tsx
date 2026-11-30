"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Loader2, Mail } from "lucide-react";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sessionAction, type ApiError } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setPending(true);
    setError(null);
    try {
      await sessionAction("forgot", { email });
      setSent(true);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Recuperar contraseña"
      description={
        sent
          ? "Si el correo está registrado, te enviamos un enlace para elegir una contraseña nueva. Vence en 60 minutos."
          : "Te enviaremos un enlace para elegir una contraseña nueva."
      }
    >
      {!sent && (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Correo</Label>
            <Input id="email" name="email" type="email" required autoComplete="username" autoFocus className="h-11" />
          </div>
          <FormError message={error} />
          <Button type="submit" className="h-11 w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Mail />}
            Enviar enlace
          </Button>
        </form>
      )}
      <Link href="/login" className="text-sm text-primary hover:underline">
        Volver a iniciar sesión
      </Link>
    </AuthShell>
  );
}
