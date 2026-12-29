import { GlitchText } from "@/components/GlitchText";
import { usePulse } from "@/lib/pulseContext";

/**
 * Make Me Pulse-inspired cinematic dual-blade split shutter & glitching chapter stamp.
 * Phase "in"  (0-270ms):  top & bottom obsidian blades snap shut with a white laser seam + glitching chapter card.
 * Phase "out" (270-650ms): blades part outward to unveil the new 3D world seamlessly.
 */
export function TransitionCurtain() {
  const { transition } = usePulse();

  if (transition.phase === "idle") return null;

  const closing = transition.phase === "in";

  return (
    <div
      key={transition.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
    >
      {/* Top obsidian blade */}
      <div
        className={
          closing
            ? "pulse-blade-top-in absolute inset-x-0 top-0 h-1/2 border-b border-white/55 bg-black"
            : "pulse-blade-top-out absolute inset-x-0 top-0 h-1/2 border-b border-white/55 bg-black"
        }
      />

      {/* Bottom obsidian blade */}
      <div
        className={
          closing
            ? "pulse-blade-bot-in absolute inset-x-0 bottom-0 h-1/2 border-t border-white/55 bg-black"
            : "pulse-blade-bot-out absolute inset-x-0 bottom-0 h-1/2 border-t border-white/55 bg-black"
        }
      />

      {/* Razor-thin horizontal laser seam across the equator */}
      <div
        className={
          closing
            ? "pulse-seam-in absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white shadow-[0_0_24px_rgba(255,255,255,0.9)]"
            : "pulse-seam-out absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white shadow-[0_0_24px_rgba(255,255,255,0.9)]"
        }
      />

      {/* Centered architectural chapter stamp with chromatic glitch echo */}
      <div
        className={
          closing
            ? "pulse-stamp-in absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            : "pulse-stamp-out absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        }
      >
        {/* Geometric reticle halo */}
        <div className="relative flex flex-col items-center">
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/25" />

          <span className="bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.34em] text-black">
            {transition.index}
          </span>

          {/* Title with RGB ghost split */}
          <div className="relative mt-4">
            <span
              className="pointer-events-none absolute inset-0 translate-x-[4px] pulse-display-thin text-[clamp(48px,10vw,120px)] leading-[0.88] tracking-[0.14em] text-[#ff1e4c]/70 mix-blend-screen"
            >
              {transition.title}
            </span>
            <span
              className="pointer-events-none absolute inset-0 -translate-x-[4px] pulse-display-thin text-[clamp(48px,10vw,120px)] leading-[0.88] tracking-[0.14em] text-[#00f0ff]/70 mix-blend-screen"
            >
              {transition.title}
            </span>
            <span className="relative pulse-display-thin text-[clamp(48px,10vw,120px)] leading-[0.88] tracking-[0.14em] text-white">
              <GlitchText text={transition.title} intro staggerMs={22} />
            </span>
          </div>

          <p className="mt-4 flex items-center gap-2.5 text-[9px] uppercase tracking-[0.38em] text-white/60">
            <span className="h-1 w-1 rotate-45 bg-white" />
            {transition.subtitle}
            <span className="h-1 w-1 rotate-45 bg-white" />
          </p>
        </div>
      </div>
    </div>
  );
}
