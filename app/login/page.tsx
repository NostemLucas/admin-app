"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TWO_FACTOR_SETUP_PATH, sessionAction, type ApiError } from "@/lib/api-client";

type Step = "password" | "code";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("password");
  const [useBackup, setUseBackup] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setPending(false);
    }
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    return run(async () => {
      const { twoFactor } = await sessionAction<{ twoFactor: boolean }>("login", {
        email: form.get("email"),
        password: form.get("password"),
      });
      // Sin 2FA todavía: la cuenta entra solo para configurarlo.
      if (twoFactor) setStep("code");
      else router.replace(TWO_FACTOR_SETUP_PATH);
    });
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code") ?? "").replace(/\s/g, "");
    return run(async () => {
      await sessionAction("verify", { code, method: useBackup ? "backup" : "totp" });
      router.replace("/");
    });
  }

  if (step === "code") {
    return (
      <AuthShell
        title="Verificación en dos pasos"
        description={
          useBackup
            ? "Escribe uno de tus códigos de respaldo. Cada código sirve una sola vez."
            : "Escribe el código de 6 dígitos de tu aplicación de autenticación."
        }
      >
        <form onSubmit={submitCode} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="code">{useBackup ? "Código de respaldo" : "Código"}</Label>
            <Input
              key={useBackup ? "backup" : "totp"}
              id="code"
              name="code"
              required
              autoFocus
              autoComplete="one-time-code"
              inputMode={useBackup ? "text" : "numeric"}
              pattern={useBackup ? undefined : "[0-9 ]{6,7}"}
              className="h-11 font-mono tracking-[0.3em]"
            />
          </div>
          <FormError message={error} />
          <Button type="submit" className="h-11 w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
            Verificar
          </Button>
        </form>
        <div className="flex flex-col gap-2 text-sm">
          <button type="button" className="text-left text-primary hover:underline" onClick={() => setUseBackup(!useBackup)}>
            {useBackup ? "Usar el código de la aplicación" : "No tengo mi teléfono: usar un código de respaldo"}
          </button>
          <button
            type="button"
            className="text-left text-muted-foreground hover:underline"
            onClick={() => {
              setStep("password");
              setError(null);
            }}
          >
            Volver
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Iniciar sesión" description="Ingresa con tu cuenta del panel.">
      <form onSubmit={submitPassword} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input id="email" name="email" type="email" required autoComplete="username" autoFocus className="h-11" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" name="password" type="password" required autoComplete="current-password" className="h-11" />
        </div>
        <FormError message={error} />
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <ArrowRight />}
          Continuar
        </Button>
      </form>
      <Link href="/recuperar" className="text-sm text-primary hover:underline">
        ¿Olvidaste tu contraseña?
      </Link>
    </AuthShell>
  );
}
