import { cn } from "@/lib/format";

/**
 * Geometric Pulse hairline divider with centered rotated diamond reticle
 * (replaces the literal hospital EKG line with authentic Make Me Pulse geometry).
 */
export function PulseLine({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex w-full items-center justify-center gap-3", className)}
    >
      <span className="pulse-hairline h-px flex-1" />
      <span className="flex items-center gap-2">
        <span className="h-1 w-1 rotate-45 bg-white/30" />
        <span className="h-2 w-2 rotate-45 border border-white/60 bg-black" />
        <span className="h-1 w-1 rotate-45 bg-white/30" />
      </span>
      <span className="pulse-hairline h-px flex-1" />
    </div>
  );
}
