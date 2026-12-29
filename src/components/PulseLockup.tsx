import { Fragment } from "react";
import { cn } from "@/lib/format";

/**
 * Iconic Make Me Pulse stacked wide-tracked monogram adapted for Zenos:
 *   H Y B R I D
 *   R A G
 *   [ Z E N O S ]
 */
export function PulseLockup({
  size = "hero",
  className,
}: {
  size?: "hero" | "compact";
  className?: string;
}) {
  if (size === "compact") {
    return (
      <div className={cn("select-none text-left", className)}>
        <span className="block text-[7.5px] font-medium uppercase tracking-[0.42em] text-white/45">
          HYBRID RAG
        </span>
        <span className="mt-1.5 inline-block bg-white px-2 py-[3px] text-[10.5px] font-bold uppercase leading-none tracking-[0.44em] text-black">
          ZENOS
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative inline-flex select-none flex-col items-start border border-white/15 bg-black/45 px-7 py-6 backdrop-blur-[2px] sm:px-9 sm:py-8",
        className,
      )}
    >
      {/* Inscribed diagonal crosshairs matching Pulse's central square reticle */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.08]"
      >
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.6" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.6" />
      </svg>

      {/* Corner registration ticks */}
      <span className="pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 border-l border-t border-white/60" />
      <span className="pointer-events-none absolute -right-px -top-px h-2.5 w-2.5 border-r border-t border-white/60" />
      <span className="pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b border-l border-white/60" />
      <span className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r border-white/60" />

      <div className="relative flex flex-col items-start gap-2.5 sm:gap-3">
        <span className="text-[11px] font-bold uppercase leading-none tracking-[0.52em] text-white sm:text-[13px]">
          HYBRID
        </span>
        <span className="text-[11px] font-bold uppercase leading-none tracking-[0.52em] text-white/90 sm:text-[13px]">
          RAG
        </span>
        <span className="inline-block bg-white px-2.5 py-1.5 text-[12px] font-bold uppercase leading-none tracking-[0.52em] text-black sm:px-3 sm:py-2 sm:text-[14px]">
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
  className,
}: {
  words: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6",
        className,
      )}
    >
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span className="pulse-display-thin text-[clamp(36px,7vw,84px)] tracking-[0.12em] text-white">
            {word}
          </span>
          {idx < words.length - 1 && (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rotate-45 bg-white/90 sm:h-2.5 sm:w-2.5"
            />
          )}
        </Fragment>
      ))}
    </div>
  );
}
