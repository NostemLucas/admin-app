import { FrameCorners } from "@/components/brand/frame-corners";

/** Bandas oficiales de FIRST.org, las mismas de la barra del detalle en el portal. */
function bandColor(score: number) {
  if (score >= 9) return "#dc2626";
  if (score >= 7) return "#f59e0b";
  if (score >= 4) return "#eab308";
  return "#3b82f6";
}

export function CvssPanel({ score, cveId }: { score?: string | null; cveId?: string | null }) {
  const value = score ? Number(score) : null;
  return (
    <div className="relative bg-background/70 p-4">
      <FrameCorners />
      <p className="font-mono text-xs tracking-widest text-primary-400 uppercase">Puntaje CVSS</p>
      <p className="mt-2 font-display text-5xl leading-none font-bold tracking-tighter tabular-nums">{value ?? "—"}</p>
      <div aria-hidden="true" className="mt-3 h-1 bg-white/10">
        {value !== null && <div className="h-full" style={{ width: `${value * 10}%`, background: bandColor(value) }} />}
      </div>
      <p className="mt-3 font-mono text-xs text-zinc-300">{cveId || "Sin CVE"}</p>
    </div>
  );
}
