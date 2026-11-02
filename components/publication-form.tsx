"use client";

import type { BaseRecord, HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CoverPlaceholder, CoverUpload } from "@/components/cover-upload";
import {
  EditorBar,
  EditorColumns,
  PANEL_LABEL,
  PanelSection,
  PropertySelect,
  SummaryInput,
  TitleInput,
} from "@/components/editor-shell";
import { HeroMeta, PageHero } from "@/components/page-hero";
import { PortalPreview } from "@/components/portal-preview";
import { MarkdownField } from "@/components/markdown-field";
import {
  CATEGORY_OPTIONS,
  publicationSchema,
  toPublicationPayload,
  type PublicationFormData,
} from "@/lib/publication-schema";

const asText = (value?: string | string[] | null) => (Array.isArray(value) ? value.join(", ") : (value ?? ""));

export function PublicationForm({ action }: { action: "create" | "edit" }) {
  const {
    refineCore: { onFinish, formLoading, query, id },
    ...form
  } = useForm<BaseRecord, HttpError, PublicationFormData>({
    resolver: zodResolver(publicationSchema),
    defaultValues: { title: "", category: "other", summary: "", content: "", tags: "", sourceUrls: "" },
    // Al crear se sigue a la edición: la portada solo se puede subir a un registro existente.
    refineCoreProps: { resource: "publications", action, redirect: "edit" },
  });

  const [title, summary, category] = form.watch(["title", "summary", "category"]);
  const categoryLabel = CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? "";

  return (
    <Form {...form}>
      <form
        className="flex flex-1 flex-col"
        onSubmit={form.handleSubmit((data) =>
          onFinish(toPublicationPayload(data) as unknown as PublicationFormData).catch(() => undefined),
        )}
      >
        <EditorBar
          section="Publicaciones"
          href="/publications"
          title={action === "create" ? "Nueva publicación" : "Editar publicación"}
          status={query?.data?.data?.status as string | undefined}
          saving={formLoading}
          submitLabel={action === "create" ? "Guardar borrador" : "Guardar cambios"}
        />
        <PageHero
          side={
            <PortalPreview
              label={categoryLabel}
              title={title}
              titlePlaceholder="Título de la publicación"
              excerpt={summary ?? undefined}
              excerptPlaceholder="Resumen"
              footer="Ciberconsejo"
            />
          }
        >
          <HeroMeta items={[categoryLabel, "Ciberconsejo"]} />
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
                      <SummaryInput placeholder="Resumen que se muestra en la lista de ciberconsejos." {...field} />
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
              <PanelSection label="Clasificación">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <PropertySelect
                      label="Categoría"
                      value={field.value}
                      options={CATEGORY_OPTIONS}
                      onChange={field.onChange}
                    />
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
              <PanelSection label="Portada">
                {action === "edit" && id != null ? (
                  <CoverUpload
                    resource="publications"
                    id={id}
                    currentUrl={query?.data?.data?.coverImagePath as string | null | undefined}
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
                          value={asText(field.value)}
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
