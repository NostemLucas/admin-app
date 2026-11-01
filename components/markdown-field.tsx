"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

interface MarkdownFieldProps {
  value?: string;
  onChange?: (value?: string) => void;
}

export function MarkdownField({ value, onChange }: MarkdownFieldProps) {
  return (
    <div
      data-color-mode="light"
      className="overflow-hidden rounded-lg border border-border"
      style={
        {
          "--color-canvas-default": "var(--card)",
          "--color-border-default": "var(--border)",
          "--color-fg-default": "var(--foreground)",
          "--color-accent-fg": "var(--primary)",
          "--color-neutral-muted": "var(--muted)",
          fontFamily: "var(--font-sans)",
        } as React.CSSProperties
      }
    >
      <MDEditor value={value} onChange={onChange} height={420} preview="live" />
    </div>
  );
}
