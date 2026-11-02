"use client";

import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";

const Preview = dynamic(() => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown), {
  ssr: false,
});

export function MarkdownPreview({ source }: { source: string }) {
  return (
    <div data-color-mode="dark">
      <Preview source={source} style={{ background: "transparent" }} />
    </div>
  );
}
