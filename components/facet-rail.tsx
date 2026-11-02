"use client";

import type { ReactNode } from "react";
import { useList } from "@refinedev/core";
import type { Column } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

export interface RailCell {
  /** Sin valor es la celda que quita el filtro. */
  value?: string;
  label: string;
  visual?: ReactNode;
}

interface FacetRailProps<TData> {
  resource: string;
  field: string;
  column?: Column<TData, unknown>;
  cells: RailCell[];
}

/** Franja de celdas de las cabeceras del portal: cada una filtra y muestra su total real. */
export function FacetRail<TData>({ resource, field, column, cells }: FacetRailProps<TData>) {
  const active = column?.getFilterValue() as string | undefined;
  return (
    <div className="grid grid-cols-2 border-t border-border bg-background/60 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none">
      {cells.map((cell) => (
        <RailButton
          key={cell.label}
          resource={resource}
          field={field}
          cell={cell}
          selected={(active ?? undefined) === cell.value}
          onSelect={() => column?.setFilterValue(cell.value)}
        />
      ))}
    </div>
  );
}

interface RailButtonProps {
  resource: string;
  field: string;
  cell: RailCell;
  selected: boolean;
  onSelect: () => void;
}

function RailButton({ resource, field, cell, selected, onSelect }: RailButtonProps) {
  const { result, query } = useList({
    resource,
    filters: cell.value ? [{ field, operator: "eq", value: cell.value }] : [],
    pagination: { currentPage: 1, pageSize: 1 },
  });
  const total = query.isLoading ? "—" : result.total ?? "—";

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative flex flex-col gap-1.5 border-r border-b border-border px-4 py-3 text-left transition-colors outline-none last:border-r-0 hover:bg-white/[0.03] focus-visible:bg-white/[0.06] sm:border-b-0 lg:px-5",
        selected && "bg-primary/10",
      )}
    >
      {selected && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-primary-400" />}
      <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{cell.label}</span>
      <span className="font-display text-2xl leading-none font-bold tracking-tight tabular-nums">{total}</span>
      {cell.visual}
    </button>
  );
}
