"use client";

import { useShow } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MarkdownPreview } from "@/components/markdown-preview";
import { WorkflowActions } from "@/components/workflow-actions";
import { cn, formatDate } from "@/lib/utils";
import { SEVERITY_CLASS, SEVERITY_OPTIONS, STATUS_CLASS, STATUS_OPTIONS } from "@/lib/alert-schema";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm">{children}</div>
    </div>
  );
}

export default function AlertShowPage() {
  const { query } = useShow({ resource: "alerts" });
  const record = query?.data?.data;
  const severity = (record?.severity as string) ?? "";
  const status = (record?.status as string) ?? "";
  const severityLabel = SEVERITY_OPTIONS.find((o) => o.value === severity)?.label ?? severity;
  const statusLabel = STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;

  return (
    <ShowView>
      {/* El backend no admite editar lo publicado: primero hay que retirarlo. */}
      <ShowViewHeader hideEdit={status !== "draft"} />

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-balance">{record?.title as string}</h1>
        <Badge className={cn("gap-1.5 border-transparent", SEVERITY_CLASS[severity] ?? "")}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {severityLabel}
        </Badge>
        <Badge className={cn("gap-1.5 border-transparent", STATUS_CLASS[status] ?? "")}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel}
        </Badge>
        {record?.id != null && (
          <div className="ml-auto">
            <WorkflowActions resource="alerts" id={record.id} status={status} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Resumen ejecutivo</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {record?.executiveSummary as string}
              </p>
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
          <Card>
            <CardHeader>
              <CardTitle>Clasificación</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Tipo">{record?.type === "alert" ? "Alerta" : "Aviso"}</Field>
              <Field label="Publicado">{formatDate(record?.publishedAt as string) ?? "No publicado"}</Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalle técnico</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="CVE">{(record?.cveId as string) || "—"}</Field>
              <Field label="CVSS Score">{(record?.cvssScore as string) || "—"}</Field>
              <Field label="CVSS Vector">{(record?.cvssVector as string) || "—"}</Field>
            </CardContent>
          </Card>
        </div>
      </div>
    </ShowView>
  );
}
