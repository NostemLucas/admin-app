// Copia de my-app/lib/content-blocks.ts: si cambia allá, cambiar aquí.
export interface ContentImage {
  src: string;
  /** Texto alternativo; también se muestra como pie. */
  alt: string;
}

export type ContentBlock =
  | { kind: "markdown"; source: string }
  | { kind: "carousel" | "gallery"; images: ContentImage[] };

const OPEN: Record<string, "carousel" | "gallery"> = { carrusel: "carousel", galeria: "gallery" };
const OPEN_LINE = /^:::\s*(carrusel|galeria)\s*$/;
const CLOSE_LINE = /^:::\s*$/;
const FENCE = /^\s*(```|~~~)/;
const IMAGE_LINE = /^\s*!\[([^\]]*)\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)\s*$/;

/** Solo imágenes por http(s) o rutas del propio sitio: nada de `javascript:` ni `data:`. */
function safeSrc(src: string): string | null {
  if (src.startsWith("/") && !src.startsWith("//")) return src;
  try {
    const url = new URL(src);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Separa el contenido en tramos de markdown y bloques de imágenes:
 *
 *     :::carrusel            :::galeria
 *     ![Pie](https://…)      ![Pie](https://…)
 *     :::                    :::
 *
 * Dentro de un bloque solo cuentan las líneas de imagen. Un bloque sin cierre, o uno escrito
 * dentro de un bloque de código, se queda como texto.
 */
export function splitContent(content: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const lines = content.split(/\r?\n/);
  let text: string[] = [];
  let inFence = false;

  const flushText = () => {
    if (text.join("").trim()) blocks.push({ kind: "markdown", source: text.join("\n") });
    text = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (FENCE.test(line)) inFence = !inFence;
    const open = !inFence && line.match(OPEN_LINE);
    const close = open ? lines.findIndex((candidate, index) => index > i && CLOSE_LINE.test(candidate)) : -1;
    if (!open || close === -1) {
      text.push(line);
      continue;
    }

    const images = lines
      .slice(i + 1, close)
      .map((candidate) => candidate.match(IMAGE_LINE))
      .flatMap((match) => {
        const src = match && safeSrc(match[2]!);
        return src ? [{ src, alt: match[1]!.trim() }] : [];
      });
    if (images.length > 0) {
      flushText();
      blocks.push({ kind: OPEN[open[1]!]!, images });
    }
    i = close;
  }
  flushText();
  return blocks;
}
