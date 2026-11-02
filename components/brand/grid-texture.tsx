import { cn } from "@/lib/utils";

/** La rejilla de plano técnico de las cabeceras del portal. */
export function GridTexture({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 mask-[radial-gradient(ellipse_70%_70%_at_60%_20%,black,transparent)]", className)}
      style={{
        opacity: 0.05,
        backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
        backgroundSize: "36px 36px",
      }}
    />
  );
}
