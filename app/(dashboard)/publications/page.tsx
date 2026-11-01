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
import { cn, formatDate } from "@/lib/utils";
import { STATUS_CLASS, STATUS_OPTIONS } from "@/lib/alert-schema";
import { CATEGORY_OPTIONS } from "@/lib/publication-schema";

interface Publication {
  id: string;
  title: string;
  category: string;
  status: string;
  publishedAt?: string | null;
}

const CATEGORY_FILTER = CATEGORY_OPTIONS.map((option) => ({ ...option }));

export default function PublicationsListPage() {
  const columns = useMemo<ColumnDef<Publication>[]>(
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
        cell: ({ getValue }) => <div className="font-medium text-foreground">{getValue<string>()}</div>,
      },
      {
        id: "category",
        accessorKey: "category",
        header: "Categoría",
        enableSorting: false,
        cell: ({ getValue }) => CATEGORY_OPTIONS.find((o) => o.value === getValue<string>())?.label ?? getValue<string>(),
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Estado",
        cell: ({ getValue }) => {
          const status = getValue<string>();
          return (
            <Badge className={cn("gap-1.5 border-transparent", STATUS_CLASS[status] ?? "")}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status}
            </Badge>
          );
        },
      },
      {
        id: "publishedAt",
        accessorKey: "publishedAt",
        header: "Publicado",
        enableColumnFilter: false,
        cell: ({ getValue }) => formatDate(getValue<string | null>()) ?? "—",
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

  const table = useTable<Publication>({
    columns,
    refineCoreProps: {
      resource: "publications",
      sorters: { initial: [{ field: "createdAt", order: "desc" }] },
    },
  });

  const categoryColumn = table.reactTable.getColumn("category");
  const statusColumn = table.reactTable.getColumn("status");

  return (
    <ListView>
      <ListViewHeader />
      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b py-4">
          <h2 className="text-sm font-bold">Todas las publicaciones</h2>
          <div className="flex flex-wrap gap-2">
            {categoryColumn && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Categoría</span>
                <DataTableFilterCombobox
                  column={categoryColumn}
                  options={CATEGORY_FILTER}
                  placeholder="Categoría"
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
