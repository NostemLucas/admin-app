"use client";

import type { BaseKey, BaseRecord, HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { CalendarDays, Lightbulb, Newspaper } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CoverUpload, useCover } from "@/components/cover-upload";
import {
  EditorBar,
  EditorColumns,
  PANEL_LABEL,
  PanelSection,
  PropertySelect,
  SourcesInput,
  SummaryInput,
  TitleInput,
  TypeChoice,
  saveOnShortcut,
} from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { PortalPreview } from "@/components/portal-preview";
import { WorkflowActions } from "@/components/workflow-actions";
import { publicationPreviewEntry } from "@/lib/portal-preview";
import { MarkdownField } from "@/components/markdown-field";
import {
  CATEGORY_OPTIONS,
  NO_CATEGORY,
  PUBLICATION_TYPES,
  publicationSchema,
  toLocalInput,
  toPublicationPayload,
  type PublicationFormData,
} from "@/lib/publication-schema";

const asText = (value?: string | string[] | null) => (Array.isArray(value) ? value.join(", ") : (value ?? ""));

const TYPE_ICONS = { tip: Lightbulb, event: CalendarDays, news: Newspaper };
const TOPIC_OPTIONS = [{ label: "Sin tema", value: NO_CATEGORY }, ...CATEGORY_OPTIONS];

export function PublicationForm({ action }: { action: "create" | "edit" }) {
  const {
    refineCore: { onFinish, formLoading, query, id, redirect },
    ...form
  } = useForm<BaseRecord, HttpError, PublicationFormData>({
    resolver: zodResolver(publicationSchema),
    defaultValues: {
      title: "",
      type: "tip",
      category: "other",
      summary: "",
      content: "",
      tags: "",
      sourceUrls: "",
      eventStartsAt: "",
      eventEndsAt: "",
      eventLocation: "",
      eventUrl: "",
    },
    // Al crear, primero se sube la portada elegida y luego se pasa a la edición.
    refineCoreProps: { resource: "publications", action, redirect: action === "create" ? false : "edit" },
  });
  const cover = useCover("publications", "cover", action === "edit" ? id : undefined);
  const currentCover = query?.data?.data?.coverImagePath as string | null | undefined;

  const type = form.watch("type") ?? "tip";
  const category = form.watch("category");
  const categoryLabel = CATEGORY_OPTIONS.find((option) => option.value === category)?.label;
  const typeLabel = PUBLICATION_TYPES.find((option) => option.value === type)?.label ?? "Ciberconsejo";

  return (
    <Form {...form}>
      <form
        className="flex flex-1 flex-col"
        onKeyDown={saveOnShortcut}
        onSubmit={form.handleSubmit(async (data) => {
          const saved = await onFinish(toPublicationPayload(data) as unknown as PublicationFormData).catch(() => undefined);
          if (!saved) return;
          form.reset(form.getValues());
          if (action !== "create") return;
          if (cover.pending) await cover.upload(cover.pending, saved.data.id as BaseKey);
          cover.clear();
          redirect("edit", saved.data.id);
        })}
      >
        <EditorBar
          section="Publicaciones"
          href="/publications"
          title={action === "create" ? "Nueva publicación" : "Editar publicación"}
          status={query?.data?.data?.status as string | undefined}
          saving={formLoading}
          submitLabel={action === "create" ? "Guardar borrador" : "Guardar cambios"}
          dirty={form.formState.isDirty || Boolean(cover.pending)}
          publish={
            action === "edit" && id != null ? (
              <WorkflowActions
                resource="publications"
                id={id}
                status={query?.data?.data?.status as string | undefined}
                disabledReason={form.formState.isDirty || cover.pending ? "Guarda los cambios antes de publicar" : undefined}
                onDone={() => redirect("show", id)}
              />
            ) : undefined
          }
          preview={<PortalPreview getEntry={() => publicationPreviewEntry(form.getValues())} cover={cover.pending ?? currentCover} />}
        />
        <PageHero side={<CoverUpload cover={cover} currentUrl={currentCover} />}>
          <HeroMeta items={categoryLabel ? [categoryLabel, typeLabel] : [typeLabel]} />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Título</FormLabel>
                    <FormControl>
                      <TitleInput placeholder="Título de la publicación" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Resumen</FormLabel>
                    <FormControl>
                      <SummaryInput placeholder="Resumen que se muestra en la lista de publicaciones." {...field} />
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
                    <MarkdownField value={field.value} onChange={field.onChange} uploadTo={{ resource: "publications", id: action === "edit" ? id : undefined }} />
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
                  render={({ field }) => (
                    <TypeChoice
                      value={field.value ?? "tip"}
                      onChange={field.onChange}
                      options={PUBLICATION_TYPES}
                      icons={TYPE_ICONS}
                      // Tres tarjetas en la columna lateral no caben («CIBERCONSEJO» se salía): filas.
                      className="grid-cols-1 [&>label]:flex-row [&>label]:items-center [&>label]:gap-3"
                    />
                  )}
                />
              </PanelSection>
              {type === "event" && (
                <PanelSection label="Evento">
                  <FormField
                    control={form.control}
                    name="eventStartsAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={PANEL_LABEL}>Inicio (hora de Bolivia)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} value={toLocalInput(field.value)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventEndsAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={PANEL_LABEL}>Fin (opcional)</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} value={toLocalInput(field.value)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={PANEL_LABEL}>Lugar o modalidad</FormLabel>
                        <FormControl>
                          <Input placeholder="La Paz · Auditorio, o Virtual" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={PANEL_LABEL}>Enlace de inscripción (opcional)</FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </PanelSection>
              )}
              <PanelSection label="Clasificación">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <PropertySelect
                        label={type === "tip" ? "Tema" : "Tema (opcional)"}
                        value={field.value ?? NO_CATEGORY}
                        options={type === "tip" ? CATEGORY_OPTIONS : TOPIC_OPTIONS}
                        onChange={field.onChange}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={PANEL_LABEL}>Etiquetas</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="correo, fraude"
                          name={field.name}
                          onBlur={field.onBlur}
                          onChange={field.onChange}
                          ref={field.ref}
                          value={asText(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
