"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";
import { FrameCorners } from "@/components/brand/frame-corners";

const MarkdownEditor = dynamic(() => import("@/components/markdown-editor"), {
  ssr: false,
  // Reserva la altura del editor para que la página no salte al cargarlo.
  loading: () => <div className="h-[520px]" />,
});

interface MarkdownFieldProps {
  value?: string;
  onChange?: (value?: string) => void;
}

export function MarkdownField({ value, onChange }: MarkdownFieldProps) {
  return (
    <div data-color-mode="dark" className="relative border border-border bg-card">
      <FrameCorners />
      <MarkdownEditor value={value} onChange={onChange} />
    </div>
  );
}
