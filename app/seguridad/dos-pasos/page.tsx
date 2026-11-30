"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import QRCode from "react-qr-code";
import { Copy, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchMe, sessionAction, type ApiError } from "@/lib/api-client";

interface Enrollment {
  totpURI: string;
  backupCodes: string[];
}

/**
 * Activación obligatoria del 2FA. Toda cuenta llega aquí en su primer ingreso: el backend
 * no deja usar el panel hasta completarlo.
 */
export default function TwoFactorSetupPage() {
  const router = useRouter();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Si ya lo tiene activado (o no hay sesión), esta página no corresponde.
  useEffect(() => {
    fetchMe()
      .then((me) => me.twoFactorEnabled && router.replace("/"))
      .catch(() => router.replace("/login"));
  }, [router]);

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

  const start = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    return run(async () => setEnrollment(await sessionAction<Enrollment>("enable-2fa", { password })));
  };

  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code") ?? "").replace(/\s/g, "");
    return run(async () => {
      await sessionAction("verify", { code, method: "totp" });
      router.replace("/");
    });
  };

  const logout = () => run(async () => {
    await sessionAction("logout");
    router.replace("/login");
  });

  if (!enrollment) {
    return (
      <AuthShell
        title="Activa la verificación en dos pasos"
        description="Para usar el panel necesitas una aplicación de autenticación (Google Authenticator, Microsoft Authenticator, Aegis…). Confirma tu contraseña para empezar."
      >
        <form onSubmit={start} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" autoFocus className="h-11" />
          </div>
          <FormError message={error} />
          <Button type="submit" className="h-11 w-full" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
            Continuar
          </Button>
        </form>
        <Button variant="ghost" className="w-fit" onClick={logout} disabled={pending}>
          <LogOut /> Cerrar sesión
        </Button>
      </AuthShell>
    );
  }

  const secret = new URL(enrollment.totpURI).searchParams.get("secret") ?? "";
  return (
    <AuthShell title="Escanea el código" description="Ábrelo con tu aplicación de autenticación y escribe el código que te muestre.">
      <div className="self-center bg-white p-3">
        <QRCode value={enrollment.totpURI} size={176} title="Código QR para la aplicación de autenticación" />
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground">¿No puedes escanear? Escribe la clave</summary>
        <p className="mt-2 font-mono text-xs break-all select-all">{secret}</p>
      </details>

      <div className="flex flex-col gap-2 border border-border p-3">
        <p className="text-sm font-medium">Códigos de respaldo</p>
        <p className="text-xs text-muted-foreground">
          Guárdalos en un lugar seguro: sirven para entrar si pierdes el teléfono. Cada uno funciona una vez y no se vuelven a mostrar.
        </p>
        <ul className="grid grid-cols-2 gap-1 font-mono text-xs">
          {enrollment.backupCodes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => navigator.clipboard.writeText(enrollment.backupCodes.join("\n"))}
        >
          <Copy /> Copiar códigos
        </Button>
      </div>

      <form onSubmit={confirm} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="code">Código de la aplicación</Label>
          <Input
            id="code"
            name="code"
            required
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9 ]{6,7}"
            className="h-11 font-mono tracking-[0.3em]"
          />
        </div>
        <FormError message={error} />
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
          Activar y entrar
        </Button>
      </form>
    </AuthShell>
  );
}
