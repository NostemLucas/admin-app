import { cn } from "@/lib/utils";

const CORNERS = ["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"];

/** Las marcas en L del marco del portal. Su contenedor debe ser `relative`. */
export function FrameCorners({ className }: { className?: string }) {
  return (
    <>
      {CORNERS.map((position) => (
        <span key={position} aria-hidden="true" className={cn("pointer-events-none absolute size-3 border-primary-400", position, className)} />
      ))}
    </>
  );
}
