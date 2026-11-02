"use client";

import type { Column } from "@tanstack/react-table";
import { CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FacetFilterProps<TData> {
  column?: Column<TData, unknown>;
  title: string;
  options: readonly { value: string; label: string }[];
}

/** Filtro por una columna. El backend filtra por igualdad, así que se elige un solo valor. */
export function FacetFilter<TData>({ column, title, options }: FacetFilterProps<TData>) {
  if (!column) return null;
  const value = (column.getFilterValue() as string | undefined) ?? "";
  const selected = options.find((option) => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed font-mono tracking-wider text-muted-foreground uppercase">
          <CirclePlus />
          {title}
          {selected && <span className="border-l border-border pl-1.5 text-foreground">{selected.label}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => column.setFilterValue(next)}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {selected && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => column.setFilterValue(undefined)}>Quitar filtro</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
