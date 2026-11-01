"use client";

import Image from "next/image";
import { useShow } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MarkdownPreview } from "@/components/markdown-preview";
import { WorkflowActions } from "@/components/workflow-actions";
import { cn, formatDate } from "@/lib/utils";
import { STATUS_CLASS, STATUS_OPTIONS } from "@/lib/alert-schema";
import { CATEGORY_OPTIONS } from "@/lib/publication-schema";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm break-words">{children}</div>
    </div>
  );
}

export default function PublicationShowPage() {
  const { query } = useShow({ resource: "publications" });
  const record = query?.data?.data;
  const status = (record?.status as string) ?? "";
  const statusLabel = STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
  const category = CATEGORY_OPTIONS.find((o) => o.value === record?.category)?.label ?? (record?.category as string);
  const cover = record?.coverImagePath as string | null | undefined;
  const tags = (record?.tags as string[] | null) ?? [];
  const sources = (record?.sourceUrls as string[] | null) ?? [];

  return (
    <ShowView>
      {/* El backend no admite editar lo publicado: primero hay que retirarlo. */}
      <ShowViewHeader hideEdit={status !== "draft"} />

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-balance">{record?.title as string}</h1>
        <Badge className={cn("gap-1.5 border-transparent", STATUS_CLASS[status] ?? "")}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel}
        </Badge>
        {record?.id != null && (
          <div className="ml-auto">
            <WorkflowActions resource="publications" id={record.id} status={status} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Resumen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{record?.summary as string}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Contenido</CardTitle>
            </CardHeader>
            <CardContent>
              <MarkdownPreview source={(record?.content as string) ?? ""} />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          {cover && (
            <div className="relative aspect-video overflow-hidden rounded-xl border">
              <Image src={cover} alt="Portada" fill unoptimized className="object-cover" />
            </div>
          )}
          <Card>
            <CardHeader>
              <CardTitle>Clasificación</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Categoría">{category}</Field>
              <Field label="Etiquetas">{tags.length ? tags.join(", ") : "—"}</Field>
              <Field label="Publicado">{formatDate(record?.publishedAt as string) ?? "No publicado"}</Field>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Fuentes</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm break-all">
              {sources.length === 0 && <span className="text-muted-foreground">Sin fuentes</span>}
              {sources.map((url) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                  {url}
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </ShowView>
  );
}
