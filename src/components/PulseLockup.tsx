import { Fragment, useEffect, useRef, useState } from "react";
import { GlitchText } from "@/components/GlitchText";
import { usePulse } from "@/lib/pulseContext";
import { cn } from "@/lib/format";

interface GlitchTransform {
  active: boolean;
  rx: number;
  ry: number;
  bx: number;
  by: number;
  gx: number;
  gy: number;
  flipX: number;
  sliceTop: number;
  sliceBottom: number;
}

const IDLE_GLITCH: GlitchTransform = {
  active: false,
  rx: 0,
  ry: 0,
  bx: 0,
  by: 0,
  gx: 0,
  gy: 0,
  flipX: 1,
  sliceTop: 100,
  sliceBottom: 0,
};

/**
 * Interactive 3D-tilting Make Me Pulse stacked monogram adapted for Zenos:
 *   H Y B R I D
 *   R A G
 *   [ Z E N O S ]
 * Faithfully reproduces Make Me Pulse's Home block:
 * - Intro sequence morphing from "2 0 2 6" -> "H Y B R I D / R A G / [ Z E N O S ]"
 * - Perpetual per-letter glyph-atlas scramble (`+-0126=A..Z[^|_`)
 * - Chaotic RGB chromatic split + horizontal slice tear + `randomGXform` mirror-flip ghosting
 */
export function PulseLockup({
  size = "hero",
  interactive = true,
  className,
}: {
  size?: "hero" | "compact";
  interactive?: boolean;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { holdProgress, glitchCount } = usePulse();
  const [hovered, setHovered] = useState(false);
  const [phase, setPhase] = useState<"intro" | "main">("intro");
  const [barScale, setBarScale] = useState(0);
  const [glitch, setGlitch] = useState<GlitchTransform>(IDLE_GLITCH);

  // Intro morph sequence echoing launchAniamtionSequence ("IN 2026" -> "MAKE ME")
  useEffect(() => {
    if (size !== "hero") return;
    const tBar = window.setTimeout(() => setBarScale(1), 160);
    const tMain = window.setTimeout(() => setPhase("main"), 1650);
    return () => {
      window.clearTimeout(tBar);
      window.clearTimeout(tMain);
    };
  }, [size]);

  // 3D perspective cursor tilt
  useEffect(() => {
    if (size !== "hero" || !interactive) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const el = cardRef.current;
    if (!el) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    const tick = () => {
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;
      const rotY = cx * 15;
      const rotX = -cy * 12;
      el.style.transform = `perspective(920px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [size, interactive]);

  // Chaotic RGB chromatic + slice + mirror-flip glitch driver (echoes bgGlitch & fgGlitch)
  useEffect(() => {
    if (size !== "hero") return;
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let alive = true;
    let burstTimer = 0;
    let resetTimer = 0;
    let stepTimer = 0;

    const fireBurst = (intensity = 1) => {
      if (!alive) return;
      let steps = 3 + Math.floor(Math.random() * 3);

      const nextStep = () => {
        if (!alive) return;
        const amp = (6 + Math.random() * 14) * intensity;
        const top = Math.floor(Math.random() * 68);
        const h = 10 + Math.floor(Math.random() * 28);
        setGlitch({
          active: true,
          rx: (Math.random() - 0.5) * amp * 1.4,
          ry: (Math.random() - 0.5) * amp * 0.45,
          bx: -(Math.random() - 0.5) * amp * 1.4,
          by: (Math.random() - 0.5) * amp * 0.45,
          gx: (Math.random() - 0.5) * amp * 2.1,
          gy: (Math.random() - 0.5) * amp * 0.5,
          flipX: Math.random() < 0.3 ? -1 : 1,
          sliceTop: top,
          sliceBottom: Math.max(0, 100 - top - h),
        });
        steps -= 1;
        if (steps > 0) {
          stepTimer = window.setTimeout(nextStep, 45 + Math.random() * 45);
        } else {
          resetTimer = window.setTimeout(() => {
            if (alive) setGlitch(IDLE_GLITCH);
          }, 55);
        }
      };

      nextStep();
    };

    // Immediate burst if hovered, holding, or external glitch triggered
    if (hovered || holdProgress > 0.1 || glitchCount > 0) {
      fireBurst(holdProgress > 0.1 ? 1.55 : hovered ? 1.25 : 1.15);
    }

    const schedule = () => {
      const delay = hovered
        ? 420 + Math.random() * 650
        : holdProgress > 0.1
          ? 160 + Math.random() * 220
          : 1900 + Math.random() * 2800;
      burstTimer = window.setTimeout(() => {
        fireBurst(holdProgress > 0.1 ? 1.6 : hovered ? 1.3 : 1);
        schedule();
      }, delay);
    };
    schedule();

    return () => {
      alive = false;
      window.clearTimeout(burstTimer);
      window.clearTimeout(resetTimer);
      window.clearTimeout(stepTimer);
    };
  }, [size, hovered, holdProgress, glitchCount]);

  if (size === "compact") {
    return (
      <div className={cn("select-none text-left", className)}>
        <span className="block text-[7.5px] font-medium uppercase tracking-[0.44em] text-white/45">
          HYBRID RAG
        </span>
        <span className="mt-1.5 inline-block bg-white px-2 py-[3px] text-[10px] font-bold uppercase leading-none tracking-[0.46em] text-black">
          ZENOS
        </span>
      </div>
    );
  }

  const line1 = phase === "intro" ? "IN2026" : "HYBRID";
  const line2 = phase === "intro" ? "2026" : "RAG";

  const renderLines = (tintClass?: string, invertClass?: string) => (
    <div className="flex flex-col items-start gap-4 sm:gap-5">
      <span
        className={cn(
          "text-[13px] font-bold uppercase leading-none tracking-[0.58em] sm:text-[15px]",
          tintClass ?? "text-white",
        )}
      >
        <GlitchText text={line1} intro ambient={!tintClass} staggerMs={55} />
      </span>
      <span
        className={cn(
          "text-[13px] font-bold uppercase leading-none tracking-[0.58em] sm:text-[15px]",
          tintClass ?? "text-white/95",
        )}
      >
        <GlitchText text={line2} intro ambient={!tintClass} staggerMs={65} />
      </span>
      <span
        style={{
          transform: `translateZ(18px) scaleX(${barScale})`,
          transformOrigin: "left center",
        }}
        className={cn(
          "inline-block px-3.5 py-2 text-[14px] font-bold uppercase leading-none tracking-[0.58em] transition-transform duration-700 ease-out sm:px-4 sm:py-2.5 sm:text-[16px]",
          invertClass ?? "bg-white text-black shadow-[0_14px_40px_rgba(255,255,255,0.16)]",
        )}
      >
        <GlitchText text="ZENOS" intro ambient={!tintClass} staggerMs={75} />
      </span>
    </div>
  );

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ transformStyle: "preserve-3d" }}
      className={cn(
        "relative inline-flex select-none flex-col items-start border border-white/25 bg-black/35 px-10 py-9 backdrop-blur-[1px] will-change-transform sm:px-14 sm:py-12",
        className,
      )}
    >
      {/* Inscribed diagonal X matching facebook_social.jpg */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.13]"
      >
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.5" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.5" />
      </svg>

      {/* Precision corner brackets */}
      <span className="pointer-events-none absolute -left-px -top-px h-3.5 w-3.5 border-l-2 border-t-2 border-white" />
      <span className="pointer-events-none absolute -right-px -top-px h-3.5 w-3.5 border-r-2 border-t-2 border-white" />
      <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-white" />
      <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-white" />

      {/* bgGlitch: Sliced & randomly mirror-flipped monochrome ghost layer */}
      {glitch.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-start justify-center px-10 py-9 opacity-65 sm:px-14 sm:py-12"
          style={{
            clipPath: `inset(${glitch.sliceTop}% 0 ${glitch.sliceBottom}% 0)`,
            transform: `translate3d(${glitch.gx}px, ${glitch.gy}px, 8px) scaleX(${glitch.flipX})`,
          }}
        >
          {renderLines("text-white/80", "bg-white/80 text-black")}
        </div>
      )}

      {/* fgGlitch: RGB Chromatic Split Red channel */}
      {glitch.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-start justify-center px-10 py-9 mix-blend-screen opacity-80 sm:px-14 sm:py-12"
          style={{
            transform: `translate3d(${glitch.rx}px, ${glitch.ry}px, 22px)`,
          }}
        >
          {renderLines("text-[#ff1e4c]", "bg-[#ff1e4c] text-black")}
        </div>
      )}

      {/* fgGlitch: RGB Chromatic Split Cyan channel */}
      {glitch.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-start justify-center px-10 py-9 mix-blend-screen opacity-80 sm:px-14 sm:py-12"
          style={{
            transform: `translate3d(${glitch.bx}px, ${glitch.by}px, 22px)`,
          }}
        >
          {renderLines("text-[#00f0ff]", "bg-[#00f0ff] text-black")}
        </div>
      )}

      {/* Primary crisp foreground typography */}
      <div className="relative" style={{ transform: "translateZ(26px)" }}>
        {renderLines()}
      </div>
    </div>
  );
}

/**
 * Architectural ultra-condensed display word separated by rotated white diamonds
 * echoing Make Me Pulse's "D ◇ R ◇ E ◇ A ◇ M" SVG sculpture, with optional ambient glyph glitches.
 */
export function DiamondWord({
  words,
  size = "lg",
  ambient = true,
  className,
}: {
  words: string[];
  size?: "sm" | "lg" | "xl";
  ambient?: boolean;
  className?: string;
}) {
  const sizeClass =
    size === "xl"
      ? "text-[clamp(48px,9.5vw,124px)] tracking-[0.14em]"
      : size === "sm"
        ? "text-[clamp(26px,4.5vw,48px)] tracking-[0.12em]"
        : "text-[clamp(36px,7vw,86px)] tracking-[0.12em]";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-7",
        className,
      )}
    >
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span className={cn("pulse-display-thin text-white", sizeClass)}>
            <GlitchText text={word} intro ambient={ambient} staggerMs={45} />
          </span>
          {idx < words.length - 1 && (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rotate-45 bg-white sm:h-2.5 sm:w-2.5"
            />
          )}
        </Fragment>
      ))}
    </div>
  );
}
