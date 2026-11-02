"use client";

import Image from "next/image";
import { useShow } from "@refinedev/core";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { FrameCorners } from "@/components/brand/frame-corners";
import { BAR_ACTION, EditorColumns, HeroTitle, PageBar, PanelSection } from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { Field } from "@/components/field";
import { MarkdownPreview } from "@/components/markdown-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkflowActions } from "@/components/workflow-actions";
import { formatDate } from "@/lib/utils";
import { CATEGORY_OPTIONS } from "@/lib/publication-schema";

export default function PublicationShowPage() {
  const { query } = useShow({ resource: "publications" });
  const record = query?.data?.data;
  const status = record?.status as string | undefined;
  const category = CATEGORY_OPTIONS.find((o) => o.value === record?.category)?.label ?? (record?.category as string);
  const cover = record?.coverImagePath as string | null | undefined;
  const tags = (record?.tags as string[] | null) ?? [];
  const sources = (record?.sourceUrls as string[] | null) ?? [];

  return (
    <>
      <PageBar title="Detalle" parent={{ label: "Publicaciones", href: "/publications" }} status={status}>
        {/* El backend no admite editar lo publicado: primero hay que retirarlo. */}
        {status === "draft" && <EditButton variant="ghost" className={BAR_ACTION} recordItemId={record?.id} resource="publications" />}
        {record?.id != null && <WorkflowActions resource="publications" id={record.id} status={status} />}
      </PageBar>
      <PageHero
        side={
          cover && (
            <div className="relative aspect-video border border-border">
              <FrameCorners />
              <Image src={cover} alt="Portada" fill unoptimized className="object-cover" />
            </div>
          )
        }
      >
        {record ? (
          <>
            <HeroMeta items={[category, "Ciberconsejo"]} />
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
        main={record && <MarkdownPreview source={(record.content as string) ?? ""} />}
        aside={
          <>
            <PanelSection label="Clasificación">
              <Field label="Categoría">{category}</Field>
              <Field label="Etiquetas">{tags.length ? tags.join(", ") : "—"}</Field>
              <Field label="Publicado">{formatDate(record?.publishedAt as string) ?? "No publicado"}</Field>
            </PanelSection>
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
