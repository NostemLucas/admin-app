"use client";

import { useBack, type BaseRecord, type HttpError } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CoverUpload } from "@/components/cover-upload";
import { MarkdownField } from "@/components/markdown-field";
import {
  CATEGORY_OPTIONS,
  publicationSchema,
  toPublicationPayload,
  type PublicationFormData,
} from "@/lib/publication-schema";

const asText = (value?: string | string[] | null) => (Array.isArray(value) ? value.join(", ") : (value ?? ""));

export function PublicationForm({ action }: { action: "create" | "edit" }) {
  const back = useBack();
  const {
    refineCore: { onFinish, formLoading, query, id },
    ...form
  } = useForm<BaseRecord, HttpError, PublicationFormData>({
    resolver: zodResolver(publicationSchema),
    defaultValues: { title: "", category: "other", summary: "", content: "", tags: "", sourceUrls: "" },
    // Al crear se sigue a la edición: la portada solo se puede subir a un registro existente.
    refineCoreProps: { resource: "publications", action, redirect: "edit" },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) =>
          onFinish(toPublicationPayload(data) as unknown as PublicationFormData).catch(() => undefined),
        )}
        className="flex flex-col gap-6"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>General</CardTitle>
                <CardDescription>Título y resumen que se muestran en la lista de ciberconsejos.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input {...field} />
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
                      <FormLabel>Resumen</FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contenido</CardTitle>
                <CardDescription>Cuerpo completo en Markdown.</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <MarkdownField value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Clasificación</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Etiquetas</FormLabel>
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
                <FormField
                  control={form.control}
                  name="sourceUrls"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fuentes</FormLabel>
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
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Portada</CardTitle>
              </CardHeader>
              <CardContent>
                {action === "edit" && id != null ? (
                  <CoverUpload
                    resource="publications"
                    id={id}
                    currentUrl={query?.data?.data?.coverImagePath as string | null | undefined}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">Guarda el borrador para poder subir una portada.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t pt-6">
          <Button variant="outline" type="button" onClick={back}>
            Cancelar
          </Button>
          <Button type="submit" disabled={formLoading}>
            {formLoading ? "Guardando..." : action === "create" ? "Guardar borrador" : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
