"use client";

import { useState } from "react";
import type { BaseRecord, HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CoverPlaceholder, CoverUpload } from "@/components/cover-upload";
import {
  BAR_ACTION,
  EditorBar,
  EditorColumns,
  PANEL_LABEL,
  PanelSection,
  SeverityChoice,
  SummaryInput,
  TitleInput,
  TypeChoice,
} from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { PortalPreview } from "@/components/portal-preview";
import { SeverityMeter } from "@/components/status-tag";
import { MarkdownField } from "@/components/markdown-field";
import { cn } from "@/lib/utils";
import {
  ALERT_TYPES,
  SEVERITY_META,
  SEVERITY_OPTIONS,
  alertSchema,
  toAlertPayload,
  type AlertFormData,
} from "@/lib/alert-schema";

export function AlertForm({ action }: { action: "create" | "edit" }) {
  const [wantsTechnical, setWantsTechnical] = useState(false);
  const {
    refineCore: { onFinish, formLoading, query, id },
    ...form
  } = useForm<BaseRecord, HttpError, AlertFormData>({
    resolver: zodResolver(alertSchema),
    defaultValues: {
      type: "advisory",
      title: "",
      severity: "medium",
      cveId: "",
      cvssVector: "",
      executiveSummary: "",
      content: "",
      sourceUrls: "",
    },
    // Al crear se sigue a la edición: la portada solo se puede subir a un registro existente.
    refineCoreProps: { resource: "alerts", action, redirect: "edit" },
  });

  const [type, severity, title, summary, cveId, cvssScore, cvssVector] = form.watch([
    "type",
    "severity",
    "title",
    "executiveSummary",
    "cveId",
    "cvssScore",
    "cvssVector",
  ]);
  const severityLabel = SEVERITY_OPTIONS.find((option) => option.value === severity)?.label ?? "";
  const typeLabel = ALERT_TYPES.find((option) => option.value === type)?.label ?? "";
  // Solo la alerta los exige; un aviso los muestra si ya los tiene o si se piden.
  const showTechnical = type === "alert" || wantsTechnical || Boolean(cveId || cvssScore || cvssVector);

  return (
    <Form {...form}>
      <form
        className="flex flex-1 flex-col"
        onSubmit={form.handleSubmit((data) =>
          onFinish(toAlertPayload(data) as unknown as AlertFormData).catch(() => undefined),
        )}
      >
        <EditorBar
          section="Alertas"
          href="/alerts"
          title={action === "create" ? "Nueva alerta" : "Editar alerta"}
          status={query?.data?.data?.status as string | undefined}
          saving={formLoading}
          submitLabel={action === "create" ? "Guardar borrador" : "Guardar cambios"}
        />
        <PageHero
          glow={SEVERITY_META[severity]?.ring}
          side={
            <PortalPreview
              label={`${severityLabel} · ${typeLabel}`}
              labelClass={SEVERITY_META[severity]?.text}
              title={title}
              titlePlaceholder="Título de la alerta"
              excerpt={summary ?? undefined}
              excerptPlaceholder="Resumen ejecutivo"
              details={
                <div className="flex flex-wrap items-center gap-3">
                  <SeverityMeter value={severity} />
                  {cveId && <span className="font-mono text-xs text-zinc-300">{cveId}</span>}
                </div>
              }
              footer={cvssScore ? `CVSS ${cvssScore}` : "Sin CVSS"}
            />
          }
        >
          <HeroMeta items={[<span key="s" className={SEVERITY_META[severity]?.text}>{severityLabel}</span>, typeLabel]} />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Título</FormLabel>
                    <FormControl>
                      <TitleInput placeholder="Título de la alerta" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="executiveSummary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Resumen ejecutivo</FormLabel>
                    <FormControl>
                      <SummaryInput placeholder="Resumen de 2 o 3 líneas que se muestra en el listado del portal." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
        </PageHero>
        <EditorColumns
          main={
            <>
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Contenido</FormLabel>
                    <MarkdownField value={field.value} onChange={field.onChange} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          }
          aside={
            <>
              <PanelSection label="Tipo">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => <TypeChoice value={field.value} onChange={field.onChange} />}
                />
              </PanelSection>
              <PanelSection label="Severidad">
                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => <SeverityChoice value={field.value} onChange={field.onChange} />}
                />
              </PanelSection>
              <PanelSection label="Detalle técnico">
                {showTechnical ? (
                  <>
                    <FormField
                      control={form.control}
                      name="cveId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={PANEL_LABEL}>CVE</FormLabel>
                          <FormControl>
                            <Input placeholder="CVE-2026-12345" className="font-mono" {...field} value={field.value ?? ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cvssScore"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={PANEL_LABEL}>Puntaje CVSS (0-10)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={0}
                              max={10}
                              step={0.1}
                              className="font-mono"
                              name={field.name}
                              onBlur={field.onBlur}
                              onChange={field.onChange}
                              ref={field.ref}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cvssVector"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={PANEL_LABEL}>Vector CVSS</FormLabel>
                          <FormControl>
                            <Input placeholder="CVSS:3.1/AV:N/AC:L/..." className="font-mono" {...field} value={field.value ?? ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : (
                  <Button type="button" variant="outline" size="sm" className={cn("self-start", BAR_ACTION)} onClick={() => setWantsTechnical(true)}>
                    <Plus />
                    Agregar CVE (opcional)
                  </Button>
                )}
              </PanelSection>
              <PanelSection label="Portada">
                {action === "edit" && id != null ? (
                  <CoverUpload
                    resource="alerts"
                    id={id}
                    field="thumbnail"
                    currentUrl={query?.data?.data?.thumbnailPath as string | null | undefined}
                  />
                ) : (
                  <CoverPlaceholder />
                )}
              </PanelSection>
              <PanelSection label="Fuentes">
                <FormField
                  control={form.control}
                  name="sourceUrls"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Fuentes</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..., https://..."
                          name={field.name}
                          onBlur={field.onBlur}
                          onChange={field.onChange}
                          ref={field.ref}
                          value={Array.isArray(field.value) ? field.value.join(", ") : (field.value ?? "")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </PanelSection>
            </>
          }
        />
      </form>
    </Form>
  );
}
