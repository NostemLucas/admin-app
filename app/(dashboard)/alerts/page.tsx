"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { useTable } from "@refinedev/react-table";
import { Pencil, Trash } from "lucide-react";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { CoverThumb } from "@/components/cover-figure";
import { PageBar } from "@/components/editor-shell";
import { SeverityMeter, SeverityTag, StatusTag } from "@/components/status-tag";
import { FacetRail } from "@/components/facet-rail";
import { HeroMeta, PageHero, totalLabel } from "@/components/page-hero";
import { HeroTitle } from "@/components/editor-shell";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { FacetFilter } from "@/components/facet-filter";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { SEVERITY_OPTIONS, STATUS_OPTIONS } from "@/lib/alert-schema";

interface Alert {
  id: string;
  title: string;
  cveId?: string;
  type: string;
  severity: string;
  status: string;
  thumbnailPath?: string | null;
}

const TYPE_OPTIONS = [
  { label: "Alerta", value: "alert" },
  { label: "Aviso", value: "advisory" },
];

const SEVERITY_CELLS = [
  { label: "Todas" },
  ...SEVERITY_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    visual: <SeverityMeter value={option.value} />,
  })),
];

export default function AlertsListPage() {
  const columns = useMemo<ColumnDef<Alert>[]>(
    () => [
      {
        id: "title",
        accessorKey: "title",
        size: 460,
        header: ({ column }) => (
          <div className="flex items-center gap-1">
            <span>Título</span>
            <DataTableSorter column={column} />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <CoverThumb src={row.original.thumbnailPath} />
            <div className="min-w-0">
              <Link href={`/alerts/show/${row.original.id}`} className="line-clamp-2 font-medium whitespace-normal text-foreground hover:underline">
                {row.original.title}
              </Link>
              {row.original.cveId && (
                <div className="font-mono text-xs text-muted-foreground">{row.original.cveId}</div>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "type",
        accessorKey: "type",
        header: "Tipo",
        cell: ({ getValue }) => (getValue<string>() === "alert" ? "Alerta" : "Aviso"),
      },
      {
        id: "severity",
        accessorKey: "severity",
        header: ({ column }) => (
          <div className="flex items-center gap-1">
            <span>Severidad</span>
            <DataTableSorter column={column} />
          </div>
        ),
        cell: ({ getValue }) => {
          const severity = getValue<string>();
          return (
            <SeverityTag value={severity} />
          );
        },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Estado",
        cell: ({ getValue }) => {
          const status = getValue<string>();
          return (
            <StatusTag value={status} />
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            {row.original.status === "draft" && (
              <EditButton size="icon-sm" variant="ghost" className="text-muted-foreground" aria-label="Editar" recordItemId={row.original.id}>
                <Pencil />
              </EditButton>
            )}
            <DeleteButton size="icon-sm" variant="ghost" className="text-muted-foreground hover:text-destructive" aria-label="Eliminar" recordItemId={row.original.id}>
              <Trash />
            </DeleteButton>
          </div>
        ),
      },
    ],
    [],
  );

  const table = useTable<Alert>({
    columns,
    refineCoreProps: {
      resource: "alerts",
      sorters: { initial: [{ field: "createdAt", order: "desc" }] },
    },
  });

  const severityColumn = table.reactTable.getColumn("severity");
  const typeColumn = table.reactTable.getColumn("type");
  const statusColumn = table.reactTable.getColumn("status");

  return (
    <>
      <PageBar title="Alertas y avisos">
        <CreateButton resource="alerts" />
      </PageBar>
      <PageHero
        rail={<FacetRail resource="alerts" field="severity" column={severityColumn} cells={SEVERITY_CELLS} />}
      >
        <HeroMeta items={[totalLabel(table.refineCore.tableQuery.data?.total ?? 0), "Portal CSIRT"]} />
        <HeroTitle>Alertas y avisos</HeroTitle>
        <p className="max-w-xl text-base leading-relaxed text-zinc-300">
          Alertas y avisos de seguridad que se publican en el portal. Un borrador no se muestra hasta publicarlo.
        </p>
      </PageHero>
      <div className="flex flex-1 flex-col gap-4 px-4 py-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          <FacetFilter column={typeColumn} title="Tipo" options={TYPE_OPTIONS} />
          <FacetFilter column={statusColumn} title="Estado" options={STATUS_OPTIONS} />
        </div>
        <DataTable table={table} />
      </div>
    </>
  );
}
