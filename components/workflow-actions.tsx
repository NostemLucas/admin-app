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
}

/**
 * El backend tiene dos estados y un solo interruptor: borrador ⇄ publicado
 * (`POST /:id/toggle-publish`). Las dos direcciones cambian lo que ve el público,
 * así que ambas piden confirmación. Se oculta si el rol no tiene permiso de publicar.
 */
export function WorkflowActions({ resource, id, status }: WorkflowActionsProps) {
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
        },
        onSettled: () => setConfirmOpen(false),
      },
    );
  }

  return (
    <>
      <Button size="sm" variant={publishing ? "default" : "outline"} onClick={() => setConfirmOpen(true)}>
        {publishing ? <Globe /> : <Undo2 />}
        {publishing ? "Publicar" : "Retirar del portal"}
      </Button>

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
