"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useTable } from "@refinedev/react-table";
import { useCan, useNotification } from "@refinedev/core";
import { Loader2 } from "lucide-react";
import { PageBar, HeroTitle } from "@/components/editor-shell";
import { HeroMeta, PageHero, totalLabel } from "@/components/page-hero";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { FacetFilter } from "@/components/facet-filter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { request, type ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";

interface IncidentReport {
  id: string;
  ticketNumber: string;
  incidentType: string;
  purpose: "informativo" | "asistencia";
  worksForOrg: boolean;
  status: string;
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "received", label: "Recibido" },
  { value: "in_review", label: "En revisión" },
  { value: "resolved", label: "Resuelto" },
];
const PURPOSE_OPTIONS = [
  { value: "asistencia", label: "Pide asistencia" },
  { value: "informativo", label: "Solo informa" },
];
const STATUS_COLOR: Record<string, string> = {
  received: "text-amber-400",
  in_review: "text-sky-400",
  resolved: "text-primary-400",
};

/**
 * Reportes enviados desde el formulario público del portal. Por diseño el backend no guarda
 * datos personales: el contacto y la descripción llegan solo en el correo al CSIRT (con el
 * mismo número de ticket). Aquí se sigue el estado de cada reporte.
 */
export default function IncidentReportsListPage() {
  const { open } = useNotification();
  const { data: canUpdate } = useCan({ resource: "incident-reports", action: "edit" });
  const [busy, setBusy] = useState<string | null>(null);

  const columns = useMemo<ColumnDef<IncidentReport>[]>(
    () => [
      {
        id: "ticketNumber",
        accessorKey: "ticketNumber",
        header: "N.º de reporte",
        cell: ({ getValue }) => <span className="font-mono text-sm font-semibold">{getValue<string>()}</span>,
      },
      {
        id: "createdAt",
        accessorKey: "createdAt",
        header: ({ column }) => (
          <div className="flex items-center gap-1">
            <span>Recibido</span>
            <DataTableSorter column={column} />
          </div>
        ),
        cell: ({ getValue }) => formatDate(getValue<string>()),
      },
      { id: "incidentType", accessorKey: "incidentType", header: "Tipo de incidente" },
      {
        id: "purpose",
        accessorKey: "purpose",
        header: "Asistencia",
        cell: ({ getValue }) =>
          getValue<string>() === "asistencia" ? (
            <span className="text-amber-400">Pide asistencia</span>
          ) : (
            <span className="text-muted-foreground">Solo informa</span>
          ),
      },
      {
        id: "worksForOrg",
        accessorKey: "worksForOrg",
        header: "Reporta",
        cell: ({ getValue }) => (getValue<boolean>() ? "Institución afectada" : "Externo / ciudadano"),
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => {
          const report = row.original;
          if (busy === report.id) return <Loader2 className="size-4 animate-spin text-muted-foreground" />;
          const label = STATUS_OPTIONS.find((s) => s.value === report.status)?.label ?? report.status;
          if (!canUpdate?.can) return <span className={STATUS_COLOR[report.status]}>{label}</span>;
          return (
            <Select value={report.status} onValueChange={(status) => void changeStatus(report, status)}>
              <SelectTrigger size="sm" className={`w-36 ${STATUS_COLOR[report.status] ?? ""}`} aria-label={`Estado de ${report.ticketNumber}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, canUpdate?.can],
  );

  const table = useTable<IncidentReport>({
    columns,
    refineCoreProps: { resource: "incident-reports", sorters: { initial: [{ field: "createdAt", order: "desc" }] } },
  });

  async function changeStatus(report: IncidentReport, status: string) {
    setBusy(report.id);
    try {
      await request(`incident-reports/${report.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      open?.({
        type: "success",
        message: `${report.ticketNumber}: ${STATUS_OPTIONS.find((s) => s.value === status)?.label}`,
      });
      await table.refineCore.tableQuery.refetch();
    } catch (e) {
      open?.({ type: "error", message: "No se pudo cambiar el estado", description: (e as ApiError).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageBar title="Reportes de incidentes" />
      <PageHero>
        <HeroMeta items={[totalLabel(table.refineCore.tableQuery.data?.total ?? 0), "Formulario del portal"]} />
        <HeroTitle>Reportes de incidentes</HeroTitle>
        <p className="max-w-xl text-base leading-relaxed text-zinc-300">
          Reportes enviados desde el portal. El número de reporte es el del formulario; el ticket de atención lo asigna RT
          al recibir el correo, que llega con los datos de contacto y la descripción. Aquí se sigue el estado.
        </p>
      </PageHero>
      <div className="flex flex-1 flex-col gap-4 px-4 py-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          <FacetFilter column={table.reactTable.getColumn("status")} title="Estado" options={STATUS_OPTIONS} />
          <FacetFilter column={table.reactTable.getColumn("purpose")} title="Asistencia" options={PURPOSE_OPTIONS} />
        </div>
        <DataTable table={table} />
      </div>
    </>
  );
}
