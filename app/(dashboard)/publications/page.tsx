"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { useTable } from "@refinedev/react-table";
import { Pencil, Trash } from "lucide-react";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { CoverThumb } from "@/components/cover-figure";
import { PageBar } from "@/components/editor-shell";
import { StatusTag } from "@/components/status-tag";
import { FacetRail } from "@/components/facet-rail";
import { HeroMeta, PageHero, totalLabel } from "@/components/page-hero";
import { HeroTitle } from "@/components/editor-shell";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { DataTableSorter } from "@/components/refine-ui/data-table/data-table-sorter";
import { FacetFilter } from "@/components/facet-filter";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { formatDate } from "@/lib/utils";
import { STATUS_OPTIONS } from "@/lib/alert-schema";
import { CATEGORY_OPTIONS, PUBLICATION_TYPES } from "@/lib/publication-schema";

interface Publication {
  id: string;
  title: string;
  type: string;
  category: string | null;
  status: string;
  publishedAt?: string | null;
  coverImagePath?: string | null;
}

const CATEGORY_FILTER = CATEGORY_OPTIONS.map((option) => ({ ...option }));
const TYPE_FILTER = PUBLICATION_TYPES.map(({ label, value }) => ({ label, value }));

const STATUS_CELLS = [{ label: "Todas" }, ...STATUS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))];

export default function PublicationsListPage() {
  const columns = useMemo<ColumnDef<Publication>[]>(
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
        cell: ({ row, getValue }) => (
          <div className="flex items-center gap-3">
            <CoverThumb src={row.original.coverImagePath} />
            <Link href={`/publications/show/${row.original.id}`} className="line-clamp-2 min-w-0 font-medium whitespace-normal text-foreground hover:underline">
              {getValue<string>()}
            </Link>
          </div>
        ),
      },
      {
        id: "type",
        accessorKey: "type",
        header: "Tipo",
        enableSorting: false,
        cell: ({ getValue }) => PUBLICATION_TYPES.find((o) => o.value === getValue<string>())?.label ?? getValue<string>(),
      },
      {
        id: "category",
        accessorKey: "category",
        header: "Tema",
        enableSorting: false,
        cell: ({ getValue }) => CATEGORY_OPTIONS.find((o) => o.value === getValue<string | null>())?.label ?? "—",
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

  const table = useTable<Publication>({
    columns,
    refineCoreProps: {
      resource: "publications",
      sorters: { initial: [{ field: "createdAt", order: "desc" }] },
    },
  });

  const typeColumn = table.reactTable.getColumn("type");
  const categoryColumn = table.reactTable.getColumn("category");
  const statusColumn = table.reactTable.getColumn("status");

  return (
    <>
      <PageBar title="Publicaciones">
        <CreateButton resource="publications" />
      </PageBar>
      <PageHero rail={<FacetRail resource="publications" field="status" column={statusColumn} cells={STATUS_CELLS} />}>
        <HeroMeta items={[totalLabel(table.refineCore.tableQuery.data?.total ?? 0), "Ciberconsejos, eventos y noticias"]} />
        <HeroTitle>Publicaciones</HeroTitle>
        <p className="max-w-xl text-base leading-relaxed text-zinc-300">
          Ciberconsejos, eventos y noticias que se publican en el portal. Un borrador no se muestra hasta publicarlo.
        </p>
      </PageHero>
      <div className="flex flex-1 flex-col gap-4 px-4 py-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          <FacetFilter column={typeColumn} title="Tipo" options={TYPE_FILTER} />
          <FacetFilter column={categoryColumn} title="Tema" options={CATEGORY_FILTER} />
        </div>
        <DataTable table={table} />
      </div>
    </>
  );
}
