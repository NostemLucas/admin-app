"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useTable } from "@refinedev/react-table";
import { Eye, Pencil, Trash } from "lucide-react";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { DataTableFilterCombobox } from "@/components/refine-ui/data-table/data-table-filter";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SEVERITY_CLASS, SEVERITY_OPTIONS, STATUS_CLASS, STATUS_OPTIONS } from "@/lib/alert-schema";

interface Alert {
  id: string;
  title: string;
  cveId?: string;
  type: string;
  severity: string;
  status: string;
}

const TYPE_OPTIONS = [
  { label: "Alerta", value: "alert" },
  { label: "Aviso", value: "advisory" },
];

export default function AlertsListPage() {
  const columns = useMemo<ColumnDef<Alert>[]>(
    () => [
      {
        id: "title",
        accessorKey: "title",
        header: ({ column }) => (
          <div className="flex items-center gap-1">
            <span>Título</span>
            <DataTableSorter column={column} />
          </div>
        ),
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">{row.original.title}</div>
            {row.original.cveId && (
              <div className="text-xs text-muted-foreground">{row.original.cveId}</div>
            )}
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
          const option = SEVERITY_OPTIONS.find((o) => o.value === severity);
          return (
            <Badge className={cn("gap-1.5 border-transparent", SEVERITY_CLASS[severity] ?? "")}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {option?.label ?? severity}
            </Badge>
          );
        },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Estado",
        cell: ({ getValue }) => {
          const status = getValue<string>();
          const option = STATUS_OPTIONS.find((o) => o.value === status);
          return (
            <Badge className={cn("gap-1.5 border-transparent", STATUS_CLASS[status] ?? "")}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {option?.label ?? status}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <ShowButton size="icon-sm" variant="outline" aria-label="Ver" recordItemId={row.original.id}>
              <Eye />
            </ShowButton>
            {row.original.status === "draft" && (
              <EditButton size="icon-sm" variant="outline" aria-label="Editar" recordItemId={row.original.id}>
                <Pencil />
              </EditButton>
            )}
            <DeleteButton size="icon-sm" aria-label="Eliminar" recordItemId={row.original.id}>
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
    <ListView>
      <ListViewHeader />
      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b py-4">
          <h2 className="text-sm font-bold">Todas las alertas</h2>
          <div className="flex flex-wrap gap-2">
            {severityColumn && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Severidad</span>
                <DataTableFilterCombobox
                column={severityColumn}
                options={SEVERITY_OPTIONS}
                placeholder="Severidad"
                triggerClassName="h-8 min-h-0 w-auto min-w-0 rounded-full text-xs"
              />
              </div>
            )}
            {typeColumn && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Tipo</span>
                <DataTableFilterCombobox
                column={typeColumn}
                options={TYPE_OPTIONS}
                placeholder="Tipo"
                triggerClassName="h-8 min-h-0 w-auto min-w-0 rounded-full text-xs"
              />
              </div>
            )}
            {statusColumn && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Estado</span>
                <DataTableFilterCombobox
                column={statusColumn}
                options={STATUS_OPTIONS}
                placeholder="Estado"
                triggerClassName="h-8 min-h-0 w-auto min-w-0 rounded-full text-xs"
              />
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="px-0 pt-0 pb-3 [&_.rounded-md.border]:rounded-none [&_.rounded-md.border]:border-none [&_.rounded-md.border]:border-t-0 [&_table]:text-sm [&>div>div:last-child]:px-5">
          <DataTable table={table} />
        </CardContent>
      </Card>
    </ListView>
  );
}
