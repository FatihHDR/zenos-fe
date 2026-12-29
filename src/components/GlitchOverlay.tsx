import { useEffect, useState } from "react";
import { usePulse } from "@/lib/pulseContext";

interface SliceBar {
  top: number;
  height: number;
  offset: number;
  tone: "white" | "cyan" | "red";
}

function makeSlices(): SliceBar[] {
  const count = 4 + Math.floor(Math.random() * 4);
  return Array.from({ length: count }, (_, i) => ({
    top: Math.floor(Math.random() * 92),
    height: 2 + Math.floor(Math.random() * 24),
    offset: (Math.random() - 0.5) * 32,
    tone: i % 3 === 0 ? "cyan" : i % 3 === 1 ? "red" : "white",
  }));
}

/**
 * Full-viewport digital glitch burst layer echoing THREE.DigitalGlitch in Make Me Pulse.
 * Fires crisp horizontal tear bars + RGB edge split + CRT scanline flash on chapter changes,
 * query submission, and CLICK & HOLD climax.
 */
export function GlitchOverlay() {
  const { glitchCount, holdProgress } = usePulse();
  const [bursting, setBursting] = useState(false);
  const [slices, setSlices] = useState<SliceBar[]>([]);

  useEffect(() => {
    if (glitchCount === 0) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    setSlices(makeSlices());
    setBursting(true);

    const t1 = window.setTimeout(() => setSlices(makeSlices()), 75);
    const t2 = window.setTimeout(() => setBursting(false), 210);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [glitchCount]);

  // Also emit subtle glitch flicker while charging CLICK & HOLD past 30%
  const holdActive = holdProgress > 0.3;
  const visible = bursting || holdActive;

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* Subtle CRT scanlines during glitch */}
      <div className="pulse-scanlines absolute inset-0 opacity-75" />

      {/* Chromatic RGB screen-edge flash */}
      <div
        className="absolute inset-0 mix-blend-screen"
        style={{
          boxShadow: bursting
            ? "inset 5px 0 0 rgba(255, 24, 76, 0.38), inset -5px 0 0 rgba(0, 240, 255, 0.38)"
            : `inset ${Math.round(holdProgress * 6)}px 0 0 rgba(255, 24, 76, ${(holdProgress * 0.32).toFixed(2)}), inset -${Math.round(holdProgress * 6)}px 0 0 rgba(0, 240, 255, ${(holdProgress * 0.32).toFixed(2)})`,
        }}
      />

      {/* Horizontal tear bars */}
      {bursting &&
        slices.map((s, idx) => {
          const bg =
            s.tone === "cyan"
              ? "rgba(0, 240, 255, 0.16)"
              : s.tone === "red"
                ? "rgba(255, 24, 76, 0.16)"
                : "rgba(255, 255, 255, 0.14)";
          return (
            <div
              key={idx}
              className="absolute inset-x-0 mix-blend-screen"
              style={{
                top: `${s.top}%`,
                height: `${s.height}px`,
                transform: `translateX(${s.offset}px)`,
                background: bg,
              }}
            />
          );
        })}
    </div>
  );
}
