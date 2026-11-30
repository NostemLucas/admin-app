"use client";

import { useState } from "react";
import { useCan, useCustomMutation, useInvalidate, type BaseKey } from "@refinedev/core";
import { Globe, Loader2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface WorkflowActionsProps {
  resource: string;
  id: BaseKey;
  status?: string;
  /** Si se indica, el botón queda desactivado y se muestra este motivo (p. ej. cambios sin guardar). */
  disabledReason?: string;
  /** Después de publicar o retirar (el editor lleva al detalle: lo publicado no se edita). */
  onDone?: () => void;
}

/**
 * El backend tiene dos estados y un solo interruptor: borrador ⇄ publicado
 * (`POST /:id/toggle-publish`). Las dos direcciones cambian lo que ve el público,
 * así que ambas piden confirmación. Se oculta si el rol no tiene permiso de publicar.
 */
export function WorkflowActions({ resource, id, status, disabledReason, onDone }: WorkflowActionsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: access } = useCan({ resource, action: "publish" });
  const { mutation } = useCustomMutation();
  const invalidate = useInvalidate();

  if (access?.can === false || (status !== "draft" && status !== "published")) return null;

  const publishing = status === "draft";
  const pending = mutation.isPending;

  function toggle() {
    mutation.mutate(
      {
        url: `${resource}/${id}/toggle-publish`,
        method: "post",
        values: {},
        successNotification: () => ({
          message: publishing ? "Publicado en el portal" : "Retirado del portal",
          type: "success",
        }),
        errorNotification: (error) => ({
          message: "No se pudo completar la acción",
          description: error?.message,
          type: "error",
        }),
      },
      {
        onSuccess: () => {
          invalidate({ resource, id, invalidates: ["list", "detail"] });
          onDone?.();
        },
        onSettled: () => setConfirmOpen(false),
      },
    );
  }

  return (
    <>
      {/* type="button": dentro del formulario del editor, si no, enviaría el formulario. */}
      <span title={disabledReason}>
        <Button
          type="button"
          variant={publishing ? "default" : "outline"}
          disabled={Boolean(disabledReason)}
          onClick={() => setConfirmOpen(true)}
        >
          {publishing ? <Globe /> : <Undo2 />}
          {publishing ? "Publicar" : "Retirar del portal"}
        </Button>
      </span>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{publishing ? "¿Publicar en el portal?" : "¿Retirar del portal?"}</DialogTitle>
            <DialogDescription>
              {publishing
                ? "Quedará visible para todo el público en aproximadamente un minuto. Para editarlo después habrá que retirarlo."
                : "Dejará de verse en el portal en aproximadamente un minuto y volverá a borrador para poder editarlo."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={pending} onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button disabled={pending} onClick={toggle}>
              {pending && <Loader2 className="animate-spin" />}
              {publishing ? "Publicar" : "Retirar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
