import type { CSSProperties } from "react";
import { cn } from "@/lib/format";

const BARS = [
  { delay: "0s", dur: "0.95s" },
  { delay: "0.18s", dur: "0.78s" },
  { delay: "0.35s", dur: "1.08s" },
  { delay: "0.12s", dur: "0.84s" },
  { delay: "0.42s", dur: "1.02s" },
  { delay: "0.24s", dur: "0.88s" },
];

/**
 * Crisp animated monochrome equalizer bars echoing Make Me Pulse's .bt-sound equalizer.
 */
export function Equalizer({
  active = true,
  bars = 6,
  className,
}: {
  active?: boolean;
  bars?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-3 items-end gap-[2.5px]",
        !active && "pulse-eq-paused",
        className,
      )}
    >
      {BARS.slice(0, bars).map((bar, i) => (
        <span
          key={i}
          className="pulse-eq-bar block h-full w-[2px] bg-current"
          style={
            {
              "--eq-delay": bar.delay,
              "--eq-dur": bar.dur,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
