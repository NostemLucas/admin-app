"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";
import { FrameCorners } from "@/components/brand/frame-corners";
import type { ImageUploadTarget } from "@/components/markdown-editor";

const MarkdownEditor = dynamic(() => import("@/components/markdown-editor"), {
  ssr: false,
  // Reserva la altura del editor para que la página no salte al cargarlo.
  loading: () => <div className="h-[520px]" />,
});

interface MarkdownFieldProps {
  value?: string;
  onChange?: (value?: string) => void;
  uploadTo?: ImageUploadTarget;
}

/** Palabras por minuto y títulos con la misma cuenta que usa el portal. */
function measure(value = "") {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return {
    words,
    minutes: Math.max(1, Math.ceil(words / 200)),
    sections: value.match(/^#{2,3}\s+\S/gm)?.length ?? 0,
  };
}

export function MarkdownField({ value, onChange, uploadTo }: MarkdownFieldProps) {
  const { words, minutes, sections } = measure(value);
  return (
    <div data-color-mode="dark" className="relative border border-border bg-card">
      <FrameCorners />
      <MarkdownEditor value={value} onChange={onChange} uploadTo={uploadTo} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-3 py-2 font-mono text-xs tracking-wider text-muted-foreground uppercase">
        <span>{words} {words === 1 ? "palabra" : "palabras"}</span>
        <span>{minutes} min de lectura</span>
        <span>{sections} en el índice</span>
        <span className="ml-auto hidden normal-case tracking-normal 2xl:inline">Los títulos ## y ### forman el índice del artículo.</span>
      </div>
    </div>
  );
}
