import { Fragment, useEffect, useRef } from "react";
import { cn } from "@/lib/format";

/**
 * Interactive 3D-tilting Make Me Pulse stacked monogram adapted for Zenos:
 *   H Y B R I D
 *   R A G
 *   [ Z E N O S ]
 * Physically responds to pointer position in 3D perspective space (rotateX / rotateY + Z-depth layers),
 * echoing Make Me Pulse's floating 3D Home centerpiece.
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
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      const rotY = cx * 14;
      const rotX = -cy * 11;
      el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [size, interactive]);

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

  return (
    <div
      ref={cardRef}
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

      <div
        className="relative flex flex-col items-start gap-4 sm:gap-5"
        style={{ transform: "translateZ(26px)" }}
      >
        <span className="text-[13px] font-bold uppercase leading-none tracking-[0.58em] text-white sm:text-[15px]">
          HYBRID
        </span>
        <span className="text-[13px] font-bold uppercase leading-none tracking-[0.58em] text-white/95 sm:text-[15px]">
          RAG
        </span>
        <span
          style={{ transform: "translateZ(18px)" }}
          className="inline-block bg-white px-3.5 py-2 text-[14px] font-bold uppercase leading-none tracking-[0.58em] text-black shadow-[0_14px_40px_rgba(255,255,255,0.16)] sm:px-4 sm:py-2.5 sm:text-[16px]"
        >
          ZENOS
        </span>
      </div>
    </div>
  );
}

/**
 * Architectural ultra-condensed display word separated by rotated white diamonds
 * echoing Make Me Pulse's "D ◇ R ◇ E ◇ A ◇ M" SVG sculpture.
 */
export function DiamondWord({
  words,
  size = "lg",
  className,
}: {
  words: string[];
  size?: "sm" | "lg" | "xl";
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
          <span className={cn("pulse-display-thin text-white", sizeClass)}>{word}</span>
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
