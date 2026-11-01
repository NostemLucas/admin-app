"use client";

import { useBack } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { BaseRecord, HttpError } from "@refinedev/core";
import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CoverUpload } from "@/components/cover-upload";
import { MarkdownField } from "@/components/markdown-field";
import {
  ALERT_TYPES,
  SEVERITY_OPTIONS,
  alertSchema,
  toAlertPayload,
  type AlertFormData,
} from "@/lib/alert-schema";

export default function AlertEditPage() {
  const back = useBack();
  const {
    refineCore: { onFinish, formLoading, query, id },
    ...form
  } = useForm<BaseRecord, HttpError, AlertFormData>({
    resolver: zodResolver(alertSchema),
    refineCoreProps: {
      resource: "alerts",
      action: "edit",
    },
  });

  return (
    <EditView>
      <EditViewHeader />
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) =>
            onFinish(toAlertPayload(data) as unknown as AlertFormData).catch(() => undefined),
          )}
          className="flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>General</CardTitle>
                  <CardDescription>Título y resumen que se muestran en el listado público.</CardDescription>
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
                    name="executiveSummary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Resumen ejecutivo</FormLabel>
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
                  <CardDescription>Cuerpo completo en Markdown, se renderiza en el detalle público.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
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
                            value={
                              Array.isArray(field.value) ? field.value.join(", ") : (field.value ?? "")
                            }
                          />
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
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ALERT_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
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
                    name="severity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Severidad</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SEVERITY_OPTIONS.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Detalle técnico</CardTitle>
                  <CardDescription>CVE y CVSS son obligatorios cuando el tipo es Alerta.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                  <FormField
                    control={form.control}
                    name="cveId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CVE ID</FormLabel>
                        <FormControl>
                          <Input placeholder="CVE-2026-12345" {...field} value={field.value ?? ""} />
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
                        <FormLabel>CVSS Score (0-10)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            max={10}
                            step={0.1}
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
                        <FormLabel>CVSS Vector</FormLabel>
                        <FormControl>
                          <Input placeholder="CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H" {...field} value={field.value ?? ""} />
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
                  {id != null && (
                    <CoverUpload
                      resource="alerts"
                      id={id}
                      field="thumbnail"
                      currentUrl={query?.data?.data?.thumbnailPath as string | null | undefined}
                    />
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
              {formLoading ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </Form>
    </EditView>
  );
}
