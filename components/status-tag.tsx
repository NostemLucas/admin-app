import { SEVERITY_META, SEVERITY_OPTIONS, STATUS_DOT, STATUS_OPTIONS } from "@/lib/alert-schema";
import { cn } from "@/lib/utils";

/** Medidor de cinco tramos del portal. Decorativo: siempre va junto a la etiqueta. */
export function SeverityMeter({ value, className }: { value: string; className?: string }) {
  const meta = SEVERITY_META[value];
  return (
    <span aria-hidden="true" className={cn("flex gap-0.5", className)}>
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className="h-1 w-3 rounded-full bg-white/10"
          style={meta && index < meta.level ? { background: meta.ring } : undefined}
        />
      ))}
    </span>
  );
}

export function SeverityTag({ value }: { value: string }) {
  const label = SEVERITY_OPTIONS.find((option) => option.value === value)?.label ?? value;
  return (
    <span className="inline-flex flex-col gap-1">
      <span className={cn("font-mono text-xs tracking-widest uppercase", SEVERITY_META[value]?.text)}>{label}</span>
      <SeverityMeter value={value} />
    </span>
  );
}

export function StatusTag({ value }: { value: string }) {
  const label = STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value;
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-widest whitespace-nowrap uppercase">
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rotate-45 bg-zinc-400", STATUS_DOT[value])} />
      {label}
    </span>
  );
}
