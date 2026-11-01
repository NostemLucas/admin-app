"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";

const Preview = dynamic(() => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown), {
  ssr: false,
});

export function MarkdownPreview({ source }: { source: string }) {
  return (
    <div
      data-color-mode="light"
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
      <Preview source={source} style={{ background: "transparent" }} />
    </div>
  );
}
