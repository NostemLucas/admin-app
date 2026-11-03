"use client";

import { useState } from "react";
import MDEditor, { commands, type ICommand, type PreviewType } from "@uiw/react-md-editor";
import { Heading2, Heading3 } from "lucide-react";
import { PortalProse } from "@/components/portal-prose";
import { useIsMobile } from "@/hooks/use-mobile";

// Solo lo que se usa al redactar. Las imágenes del contenido aún no tienen subida en el panel.
const TOOLBAR = [
  { ...commands.title2, icon: <Heading2 size={16} aria-hidden /> },
  { ...commands.title3, icon: <Heading3 size={16} aria-hidden /> },
  commands.bold,
  commands.italic,
  commands.divider,
  commands.unorderedListCommand,
  commands.orderedListCommand,
  commands.quote,
  commands.divider,
  commands.link,
  commands.code,
  commands.codeBlock,
  commands.table,
  commands.hr,
];

const MODES: { command: ICommand; value: PreviewType; label: string }[] = [
  { command: commands.codeEdit, value: "edit", label: "Escribir" },
  { command: commands.codeLive, value: "live", label: "Dividido" },
  { command: commands.codePreview, value: "preview", label: "Vista previa" },
];

interface MarkdownEditorProps {
  value?: string;
  onChange?: (value?: string) => void;
}

export default function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const [mode, setMode] = useState<PreviewType>("edit");
  const isMobile = useIsMobile();

  // Dos columnas no caben en un celular.
  const modeCommands = MODES.filter((option) => !isMobile || option.value !== "live").map(
    (option): ICommand => ({
      ...option.command,
      icon: <span className="font-mono text-xs tracking-wider uppercase">{option.label}</span>,
      buttonProps: { "aria-label": option.label, "aria-pressed": mode === option.value },
      execute: () => setMode(option.value),
    }),
  );

  return (
    <MDEditor
      value={value}
      onChange={onChange}
      height={520}
      preview={mode}
      commands={TOOLBAR}
      extraCommands={[...modeCommands, commands.divider, commands.fullscreen]}
      components={{ preview: (source) => <PortalProse source={source} /> }}
      visibleDragbar={false}
      textareaProps={{ placeholder: "Escribe el contenido...", "aria-label": "Contenido" }}
    />
  );
}
