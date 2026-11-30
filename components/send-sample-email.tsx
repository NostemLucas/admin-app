"use client";

import { useState, type FormEvent } from "react";
import { useGetIdentity, useNotification, type BaseKey } from "@refinedev/core";
import { Loader2, Mail, Send } from "lucide-react";
import { BAR_ACTION } from "@/components/editor-shell";
import { FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { request, type ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

/**
 * «Enviar por correo»: manda la versión guardada completa (borrador o publicada) a una
 * dirección, como muestra en formato de correo simple. Por defecto, al propio usuario.
 */
export function SendSampleEmail({ resource, id }: { resource: "alerts" | "publications"; id: BaseKey }) {
  const { open: notify } = useNotification();
  const { data: identity } = useGetIdentity<{ email?: string }>();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const to = String(new FormData(event.currentTarget).get("to") ?? "").trim();
    setPending(true);
    setError(null);
    try {
      await request(`${resource}/${id}/send-email`, { method: "POST", body: JSON.stringify({ to }) });
      notify?.({ type: "success", message: "Correo enviado", description: to });
      setOpen(false);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
    >
      <Button
        type="button"
        variant="ghost"
        aria-label="Enviar por correo"
        className={cn("text-muted-foreground", BAR_ACTION)}
        onClick={() => setOpen(true)}
      >
        <Mail />
        <span className="hidden sm:inline">Enviar por correo</span>
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enviar por correo</DialogTitle>
          <DialogDescription>
            Se envía la versión guardada completa, en un formato de correo simple. Sirve para revisarla o
            compartirla antes de publicar.
          </DialogDescription>
        </DialogHeader>
        <form id="send-sample-form" onSubmit={submit} className="grid gap-1.5">
          <Label htmlFor="sample-to">Correo de destino</Label>
          <Input id="sample-to" name="to" type="email" required defaultValue={identity?.email ?? ""} autoFocus />
          <FormError message={error} />
        </form>
        <DialogFooter>
          <Button type="submit" form="send-sample-form" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Send />}
            Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
