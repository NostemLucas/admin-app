"use client";

import { useShow } from "@refinedev/core";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { BAR_ACTION, EditorColumns, HeroTitle, PageBar, PanelSection } from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { Field } from "@/components/field";
import { CoverFigure } from "@/components/cover-figure";
import { PortalPreview } from "@/components/portal-preview";
import { PortalProse } from "@/components/portal-prose";
import { publicationPreviewEntry } from "@/lib/portal-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkflowActions } from "@/components/workflow-actions";
import { SendSampleEmail } from "@/components/send-sample-email";
import { formatDate } from "@/lib/utils";
import { CATEGORY_OPTIONS, PUBLICATION_TYPES, toLocalInput } from "@/lib/publication-schema";

export default function PublicationShowPage() {
  const { query } = useShow({ resource: "publications" });
  const record = query?.data?.data;
  const status = record?.status as string | undefined;
  const category = CATEGORY_OPTIONS.find((o) => o.value === record?.category)?.label;
  const type = PUBLICATION_TYPES.find((o) => o.value === (record?.type ?? "tip"))?.label ?? "Ciberconsejo";
  const isEvent = record?.type === "event";
  /** Fecha y hora de Bolivia, como se cargó en el formulario. */
  const eventTime = (value: unknown) => (typeof value === "string" && value ? toLocalInput(value).replace("T", " · ") : "—");
  const cover = record?.coverImagePath as string | null | undefined;
  const tags = (record?.tags as string[] | null) ?? [];
  const sources = (record?.sourceUrls as string[] | null) ?? [];

  return (
    <>
      <PageBar title="Detalle" parent={{ label: "Publicaciones", href: "/publications" }} status={status}>
        {record && <PortalPreview getEntry={() => publicationPreviewEntry(record)} cover={cover} />}
        {/* El backend no admite editar lo publicado: primero hay que retirarlo. */}
        {status === "draft" && <EditButton variant="ghost" className={BAR_ACTION} recordItemId={record?.id} resource="publications" />}
        {record?.id != null && <SendSampleEmail resource="publications" id={record.id} />}
        {record?.id != null && <WorkflowActions resource="publications" id={record.id} status={status} />}
      </PageBar>
      <PageHero
        side={cover && <CoverFigure src={cover} />}
      >
        {record ? (
          <>
            <HeroMeta items={category ? [category, type] : [type]} />
            <HeroTitle>{record.title as string}</HeroTitle>
            <p className="max-w-3xl text-base leading-relaxed text-zinc-300">{record.summary as string}</p>
          </>
        ) : (
          <>
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-16 w-full" />
          </>
        )}
      </PageHero>
      <EditorColumns
        main={record && <PortalProse source={(record.content as string) ?? ""} />}
        aside={
          <>
            <PanelSection label="Clasificación">
              <Field label="Tipo">{type}</Field>
              <Field label="Tema">{category ?? "—"}</Field>
              <Field label="Etiquetas">{tags.length ? tags.join(", ") : "—"}</Field>
              <Field label="Publicado">{formatDate(record?.publishedAt as string) ?? "No publicado"}</Field>
            </PanelSection>
            {isEvent && (
              <PanelSection label="Evento">
                <Field label="Inicio">{eventTime(record?.eventStartsAt)}</Field>
                <Field label="Fin">{eventTime(record?.eventEndsAt)}</Field>
                <Field label="Lugar">{(record?.eventLocation as string | null) || "—"}</Field>
                <Field label="Inscripción">
                  {record?.eventUrl ? (
                    <a href={record.eventUrl as string} target="_blank" rel="noopener noreferrer" className="break-all text-primary-400 underline underline-offset-2">
                      {record.eventUrl as string}
                    </a>
                  ) : (
                    "—"
                  )}
                </Field>
              </PanelSection>
            )}
            <PanelSection label="Fuentes">
              {sources.length === 0 && <span className="text-sm text-muted-foreground">Sin fuentes</span>}
              {sources.map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm break-all text-primary-400 underline underline-offset-2"
                >
                  {url}
                </a>
              ))}
            </PanelSection>
          </>
        }
      />
    </>
  );
}
