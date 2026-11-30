"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useTable } from "@refinedev/react-table";
import { useGetIdentity, useNotification } from "@refinedev/core";
import { Ban, KeyRound, Loader2, LogOut, MoreHorizontal, ShieldCheck, ShieldOff, UserPlus, UserRoundCheck } from "lucide-react";
import { PageBar, HeroTitle } from "@/components/editor-shell";
import { HeroMeta, PageHero, totalLabel } from "@/components/page-hero";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { FacetFilter } from "@/components/facet-filter";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { request, sessionAction, type ApiError } from "@/lib/api-client";

interface User {
  id: string;
  names: string;
  lastNames: string | null;
  email: string;
  roles: string[];
  banned: boolean;
  twoFactorEnabled: boolean;
}

/** Roles del backend (Casbin) y lo que puede hacer cada uno. */
const ROLE_OPTIONS = [
  { value: "redactor", label: "Redactor", hint: "Crea y edita borradores" },
  { value: "publisher", label: "Publicador", hint: "Además publica y borra" },
  { value: "admin", label: "Administrador", hint: "Todo, incluidos los usuarios" },
] as const;
const roleLabel = (role: string) => ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;

const STATE_OPTIONS = [
  { value: "false", label: "Activos" },
  { value: "true", label: "Bloqueados" },
];

export default function UsersListPage() {
  const { open } = useNotification();
  const { data: identity } = useGetIdentity<{ id: string }>();
  const [busy, setBusy] = useState<string | null>(null);

  const table = useTable<User>({
    columns: useMemo<ColumnDef<User>[]>(
      () => [
        {
          id: "names",
          accessorKey: "names",
          header: "Persona",
          size: 360,
          cell: ({ row }) => (
            <div className="min-w-0">
              <div className="font-medium">{`${row.original.names} ${row.original.lastNames ?? ""}`.trim()}</div>
              <div className="text-xs text-muted-foreground">{row.original.email}</div>
            </div>
          ),
        },
        {
          id: "role",
          accessorFn: (user) => user.roles.join(","),
          header: "Rol",
          cell: ({ row }) => row.original.roles.map(roleLabel).join(", ") || "Sin rol",
        },
        {
          id: "twoFactorEnabled",
          accessorKey: "twoFactorEnabled",
          header: "2FA",
          cell: ({ getValue }) =>
            getValue<boolean>() ? (
              <span className="inline-flex items-center gap-1 text-xs text-primary"><ShieldCheck className="size-3.5" /> Activo</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-amber-400"><ShieldOff className="size-3.5" /> Pendiente</span>
            ),
        },
        {
          id: "banned",
          accessorKey: "banned",
          header: "Estado",
          cell: ({ getValue }) =>
            getValue<boolean>() ? <span className="text-xs text-destructive">Bloqueado</span> : <span className="text-xs text-muted-foreground">Activo</span>,
        },
        { id: "actions", header: "", cell: ({ row }) => <UserActions user={row.original} /> },
      ],
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [busy, identity?.id],
    ),
    refineCoreProps: { resource: "users", sorters: { initial: [{ field: "createdAt", order: "desc" }] } },
  });

  async function act(user: User, label: string, action: () => Promise<unknown>) {
    setBusy(user.id);
    try {
      await action();
      open?.({ type: "success", message: label, description: user.email });
      await table.refineCore.tableQuery.refetch();
    } catch (e) {
      open?.({ type: "error", message: "No se pudo completar", description: (e as ApiError).message });
    } finally {
      setBusy(null);
    }
  }

  const admin = (operation: string, body: Record<string, unknown>) =>
    request(`auth/admin/${operation}`, { method: "POST", body: JSON.stringify(body) });

  function UserActions({ user }: { user: User }) {
    const isSelf = user.id === identity?.id;
    if (busy === user.id) return <Loader2 className="ml-auto size-4 animate-spin text-muted-foreground" />;
    return (
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Acciones para ${user.email}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>Rol</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={user.roles[0]}
              onValueChange={(role) => act(user, `Rol cambiado a ${roleLabel(role)}`, () => admin("set-role", { userId: user.id, role }))}
            >
              {ROLE_OPTIONS.map((role) => (
                // Nadie se quita a sí mismo el rol de admin: el panel podría quedar sin administradores.
                <DropdownMenuRadioItem key={role.value} value={role.value} disabled={isSelf}>
                  <span className="flex flex-col">
                    <span>{role.label}</span>
                    <span className="text-xs text-muted-foreground">{role.hint}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => act(user, "Enlace de contraseña enviado", () => sessionAction("forgot", { email: user.email }))}>
              <KeyRound /> Enviar enlace de contraseña
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isSelf}
              onSelect={() => act(user, "Sesiones cerradas", () => admin("revoke-user-sessions", { userId: user.id }))}
            >
              <LogOut /> Cerrar sus sesiones
            </DropdownMenuItem>
            {user.banned ? (
              <DropdownMenuItem onSelect={() => act(user, "Usuario desbloqueado", () => admin("unban-user", { userId: user.id }))}>
                <UserRoundCheck /> Desbloquear
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                disabled={isSelf}
                className="text-destructive"
                onSelect={() => act(user, "Usuario bloqueado", () => admin("ban-user", { userId: user.id }))}
              >
                <Ban /> Bloquear acceso
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <>
      <PageBar title="Usuarios">
        <InviteDialog onInvited={() => table.refineCore.tableQuery.refetch()} />
      </PageBar>
      <PageHero>
        <HeroMeta items={[totalLabel(table.refineCore.tableQuery.data?.total ?? 0), "Acceso al panel"]} />
        <HeroTitle>Usuarios</HeroTitle>
        <p className="max-w-xl text-base leading-relaxed text-zinc-300">
          Quién puede entrar al panel y con qué rol. Cada persona elige su contraseña con el enlace que recibe por correo y debe activar la verificación en dos pasos.
        </p>
      </PageHero>
      <div className="flex flex-1 flex-col gap-4 px-4 py-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          <FacetFilter column={table.reactTable.getColumn("role")} title="Rol" options={ROLE_OPTIONS} />
          <FacetFilter column={table.reactTable.getColumn("banned")} title="Estado" options={STATE_OPTIONS} />
        </div>
        <DataTable table={table} />
      </div>
    </>
  );
}

function InviteDialog({ onInvited }: { onInvited: () => void }) {
  const { open: notify } = useNotification();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<string>("redactor");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const { emailSent } = await sessionAction<{ emailSent: boolean }>("invite", {
        name: form.get("name"),
        lastNames: form.get("lastNames"),
        email: form.get("email"),
        role,
      });
      notify?.({
        type: emailSent ? "success" : "error",
        message: emailSent ? "Invitación enviada" : "Usuario creado, pero el correo no salió",
        description: emailSent
          ? "Recibirá un enlace para elegir su contraseña."
          : "Usa «Enviar enlace de contraseña» en su fila para reintentar.",
      });
      setOpen(false);
      onInvited();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus /> Invitar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invitar a una persona</DialogTitle>
          <DialogDescription>Le enviaremos un enlace para elegir su contraseña. Nadie más la conoce.</DialogDescription>
        </DialogHeader>
        <form id="invite-form" onSubmit={submit} className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" name="name" required maxLength={150} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="lastNames">Apellidos</Label>
              <Input id="lastNames" name="lastNames" maxLength={150} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="invite-email">Correo</Label>
            <Input id="invite-email" name="email" type="email" required />
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-sm font-medium">Rol</legend>
            {ROLE_OPTIONS.map((option) => (
              <label key={option.value} className="flex cursor-pointer items-start gap-2 border border-border p-2 has-[:checked]:border-primary">
                <input type="radio" name="role" value={option.value} checked={role === option.value} onChange={() => setRole(option.value)} className="mt-1" />
                <span>
                  <span className="block text-sm">{option.label}</span>
                  <span className="block text-xs text-muted-foreground">{option.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <FormError message={error} />
        </form>
        <DialogFooter>
          <Button type="submit" form="invite-form" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <UserPlus />}
            Enviar invitación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
