"use client";

import { useShow } from "@refinedev/core";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { CvssPanel } from "@/components/cvss-panel";
import { BAR_ACTION, EditorColumns, HeroTitle, PageBar, PanelSection } from "@/components/editor-shell";
import { Field } from "@/components/field";
import { CoverFigure } from "@/components/cover-figure";
import { PortalPreview } from "@/components/portal-preview";
import { PortalProse } from "@/components/portal-prose";
import { alertPreviewEntry } from "@/lib/portal-preview";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkflowActions } from "@/components/workflow-actions";
import { SendSampleEmail } from "@/components/send-sample-email";
import { SEVERITY_META, SEVERITY_OPTIONS } from "@/lib/alert-schema";
import { formatDate } from "@/lib/utils";

export default function AlertShowPage() {
  const { query } = useShow({ resource: "alerts" });
  const record = query?.data?.data;
  const status = record?.status as string | undefined;
  const severity = (record?.severity as string) ?? "";
  const severityLabel = SEVERITY_OPTIONS.find((option) => option.value === severity)?.label ?? severity;
  const typeLabel = record?.type === "alert" ? "Alerta" : "Aviso";
  const cover = record?.thumbnailPath as string | null | undefined;

  return (
    <>
      <PageBar title="Detalle" parent={{ label: "Alertas y avisos", href: "/alerts" }} status={status}>
        {record && <PortalPreview getEntry={() => alertPreviewEntry(record)} cover={cover} />}
        {/* El backend no admite editar lo publicado: primero hay que retirarlo. */}
        {status === "draft" && <EditButton variant="ghost" className={BAR_ACTION} recordItemId={record?.id} resource="alerts" />}
        {record?.id != null && <SendSampleEmail resource="alerts" id={record.id} />}
        {record?.id != null && <WorkflowActions resource="alerts" id={record.id} status={status} />}
      </PageBar>
      <PageHero
        glow={SEVERITY_META[severity]?.ring}
        side={
          record && (
            <div className="flex flex-col gap-4">
              {cover && <CoverFigure src={cover} />}
              <CvssPanel score={record.cvssScore as string | null} cveId={record.cveId as string | null} />
            </div>
          )
        }
      >
        {record ? (
          <>
            <HeroMeta items={[<span key="s" className={SEVERITY_META[severity]?.text}>{severityLabel}</span>, typeLabel]} />
            <HeroTitle>{record.title as string}</HeroTitle>
            <p className="max-w-3xl text-base leading-relaxed text-zinc-300">{record.executiveSummary as string}</p>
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
              <Field label="Tipo">{typeLabel}</Field>
              <Field label="Severidad">{severityLabel}</Field>
              <Field label="Publicado">{formatDate(record?.publishedAt as string) ?? "No publicado"}</Field>
            </PanelSection>
            <PanelSection label="Vector CVSS">
              <p className="font-mono text-xs break-all text-zinc-300">{(record?.cvssVector as string) || "—"}</p>
            </PanelSection>
          </>
        }
      />
    </>
  );
}
