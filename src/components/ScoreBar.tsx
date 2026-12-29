import { clamp } from "@/lib/format";

export function ScoreBar({
  value,
  max,
  tone = "accent",
  label,
}: {
  value: number;
  max: number;
  tone?: "accent" | "muted";
  label?: string;
}) {
  const ratio = max > 0 ? clamp(value / max, 0, 1) : 0;
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative h-[3px] flex-1 overflow-hidden bg-white/10">
        <div
          className={
            tone === "accent"
              ? "h-full bg-white transition-[width] duration-500 ease-out"
              : "h-full bg-white/40 transition-[width] duration-500 ease-out"
          }
          style={{ width: `${Math.max(ratio * 100, 2)}%` }}
        />
      </div>
      {label && <span className="font-mono text-[9.5px] text-white/55">{label}</span>}
    </div>
  );
}
