import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { splitContent } from "@/lib/content-blocks";

// Copia de `PROSE` en my-app/components/shared/entry-article.tsx: si cambia allá, cambiar aquí.
const PROSE =
  "prose prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:mt-12 prose-h2:mb-4 prose-h2:text-3xl prose-h3:mt-8 prose-h3:mb-2 prose-h3:text-xl prose-p:text-zinc-300 prose-p:leading-relaxed prose-li:text-zinc-300 prose-li:marker:text-primary-400 prose-strong:font-semibold prose-strong:text-foreground prose-a:text-primary-400 prose-a:font-medium prose-a:underline-offset-2 prose-code:text-primary-300 prose-code:before:content-none prose-code:after:content-none prose-code:rounded-sm prose-code:border prose-code:border-panel-border prose-code:bg-panel prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-[0.85em] prose-pre:rounded-sm prose-pre:border prose-pre:border-panel-border prose-pre:bg-panel prose-blockquote:border-primary-500 prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-zinc-300 prose-hr:my-12 prose-hr:border-panel-border prose-table:text-sm prose-th:font-display prose-th:text-foreground prose-td:text-zinc-300 prose-img:rounded-sm prose-img:border prose-img:border-panel-border";

const BLOCK_LABEL = { carousel: "Carrusel", gallery: "Galería" } as const;

/**
 * El contenido con la misma tipografía del artículo del portal. Los bloques de carrusel y
 * galería se muestran como una grilla con su nombre; el aspecto final se ve en «Ver en el portal».
 */
export function PortalProse({ source }: { source: string }) {
  return (
    <div className={PROSE}>
      {splitContent(source).map((block, i) =>
        block.kind === "markdown" ? (
          <ReactMarkdown key={i} remarkPlugins={[remarkGfm]}>
            {block.source}
          </ReactMarkdown>
        ) : (
          <figure key={i} className="not-prose my-8 border border-border p-3">
            <figcaption className="mb-3 font-mono text-xs tracking-widest text-primary-400 uppercase">
              {BLOCK_LABEL[block.kind]} · {block.images.length} {block.images.length === 1 ? "imagen" : "imágenes"}
            </figcaption>
            <ul className="grid grid-cols-3 gap-2">
              {block.images.map((image, j) => (
                <li key={`${image.src}-${j}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- imágenes del backend, de tamaño libre */}
                  <img src={image.src} alt={image.alt} className="aspect-square w-full border border-border object-cover" />
                </li>
              ))}
            </ul>
          </figure>
        ),
      )}
    </div>
  );
}
