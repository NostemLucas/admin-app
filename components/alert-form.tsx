"use client";

import { useState } from "react";
import type { BaseKey, BaseRecord, HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CoverUpload, useCover } from "@/components/cover-upload";
import {
  BAR_ACTION,
  EditorBar,
  EditorColumns,
  PANEL_LABEL,
  PanelSection,
  SeverityChoice,
  SourcesInput,
  SummaryInput,
  TitleInput,
  TypeChoice,
  saveOnShortcut,
} from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { PortalPreview } from "@/components/portal-preview";
import { WorkflowActions } from "@/components/workflow-actions";
import { alertPreviewEntry } from "@/lib/portal-preview";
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
    refineCore: { onFinish, formLoading, query, id, redirect },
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
    // Al crear, primero se sube la portada elegida y luego se pasa a la edición.
    refineCoreProps: { resource: "alerts", action, redirect: action === "create" ? false : "edit" },
  });
  const cover = useCover("alerts", "thumbnail", action === "edit" ? id : undefined);
  const currentCover = query?.data?.data?.thumbnailPath as string | null | undefined;

  const [type, severity, cveId, cvssScore, cvssVector] = form.watch([
    "type",
    "severity",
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
        onKeyDown={saveOnShortcut}
        onSubmit={form.handleSubmit(async (data) => {
          const saved = await onFinish(toAlertPayload(data) as unknown as AlertFormData).catch(() => undefined);
          if (!saved) return;
          form.reset(form.getValues());
          if (action !== "create") return;
          if (cover.pending) await cover.upload(cover.pending, saved.data.id as BaseKey);
          cover.clear();
          redirect("edit", saved.data.id);
        })}
      >
        <EditorBar
          section="Alertas y avisos"
          href="/alerts"
          title={action === "create" ? "Nueva alerta" : "Editar alerta"}
          status={query?.data?.data?.status as string | undefined}
          saving={formLoading}
          submitLabel={action === "create" ? "Guardar borrador" : "Guardar cambios"}
          dirty={form.formState.isDirty || Boolean(cover.pending)}
          publish={
            action === "edit" && id != null ? (
              <WorkflowActions
                resource="alerts"
                id={id}
                status={query?.data?.data?.status as string | undefined}
                disabledReason={form.formState.isDirty || cover.pending ? "Guarda los cambios antes de publicar" : undefined}
                onDone={() => redirect("show", id)}
              />
            ) : undefined
          }
          preview={<PortalPreview getEntry={() => alertPreviewEntry(form.getValues())} cover={cover.pending ?? currentCover} />}
        />
        <PageHero
          glow={SEVERITY_META[severity]?.ring}
          side={<CoverUpload cover={cover} currentUrl={currentCover} ring={SEVERITY_META[severity]?.ring} />}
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
                    <MarkdownField value={field.value} onChange={field.onChange} uploadTo={{ resource: "alerts", id: action === "edit" ? id : undefined }} />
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
              <PanelSection label="Fuentes">
                <FormField
                  control={form.control}
                  name="sourceUrls"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Fuentes</FormLabel>
                      <FormControl>
                        <SourcesInput name={field.name} onBlur={field.onBlur} onChange={field.onChange} ref={field.ref} value={field.value} />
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
