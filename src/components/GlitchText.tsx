import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

/**
 * Authentic Make Me Pulse glyph atlas (extracted from pulse/labels0.jpg).
 */
const ATLAS = "+-0126=ABCDEFGHIJKLMNOPQRSTUVWXYZ[^|_";

function glyphAt(idx: number): string {
  const n = ATLAS.length;
  return ATLAS[((idx % n) + n) % n];
}

function baseIndexOf(ch: string): number {
  const upper = ch.toUpperCase();
  const idx = ATLAS.indexOf(upper);
  return idx >= 0 ? idx : -1;
}

/**
 * Authentic Make Me Pulse rolling glyph-atlas scramble text (echoes `class M` in pulse/script.src.js):
 * - Optional intro decode rolling 13 glyphs back into place staggered per letter
 * - Optional perpetual ambient per-letter random glitch (jumps back 4 glyphs every 2–5.5s)
 * - Optional hover scramble decode
 */
export function GlitchText({
  text,
  ambient = false,
  onHover = false,
  intro = false,
  staggerMs = 65,
  triggerKey,
  className,
}: {
  text: string;
  ambient?: boolean;
  onHover?: boolean;
  intro?: boolean;
  staggerMs?: number;
  triggerKey?: string | number;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clearTimers = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const runDecode = useCallback(
    (target: string, stepsBack = 11, durationMs = 520, stagger = staggerMs) => {
      if (reduced) {
        setDisplay(target);
        return;
      }
      window.cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const chars = Array.from(target);

      const frame = (now: number) => {
        if (!mountedRef.current) return;
        let done = true;
        const out = chars.map((ch, idx) => {
          const bIdx = baseIndexOf(ch);
          if (bIdx < 0) return ch;
          const elapsed = now - start - idx * stagger;
          if (elapsed < 0) {
            done = false;
            return glyphAt(bIdx - stepsBack);
          }
          const t = Math.min(1, elapsed / durationMs);
          if (t < 1) {
            done = false;
            // Quad.easeOut matching Pulse's TweenMax Quad.easeOut
            const eased = 1 - (1 - t) * (1 - t);
            const cur = Math.round(bIdx - stepsBack * (1 - eased));
            return glyphAt(cur);
          }
          return ch;
        });

        setDisplay(out.join(""));
        if (!done) {
          rafRef.current = window.requestAnimationFrame(frame);
        }
      };

      rafRef.current = window.requestAnimationFrame(frame);
    },
    [reduced, staggerMs],
  );

  // Intro or triggerKey decode
  useEffect(() => {
    mountedRef.current = true;
    if (intro || triggerKey !== undefined) {
      runDecode(text, 12, 580, staggerMs);
    } else {
      setDisplay(text);
    }
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [text, intro, triggerKey, staggerMs, runDecode, clearTimers]);

  // Perpetual per-letter ambient glitch (exact Pulse class M._glitch behavior)
  useEffect(() => {
    if (!ambient || reduced) return;
    mountedRef.current = true;

    const chars = Array.from(text);
    const activeOffsets = new Map<number, number>();
    let loopRaf = 0;

    const renderWithOffsets = () => {
      if (!mountedRef.current) return;
      const out = chars.map((ch, idx) => {
        const off = activeOffsets.get(idx);
        if (off === undefined || off === 0) return ch;
        const bIdx = baseIndexOf(ch);
        if (bIdx < 0) return ch;
        return glyphAt(bIdx - off);
      });
      setDisplay(out.join(""));
    };

    const scheduleLetter = (idx: number) => {
      const wait = 2000 + Math.random() * 4200;
      const tid = window.setTimeout(() => {
        if (!mountedRef.current) return;
        const glitchStart = performance.now();
        const duration = 260 + Math.random() * 140;
        const jump = 4 + Math.floor(Math.random() * 3);

        const step = (now: number) => {
          if (!mountedRef.current) return;
          const t = Math.min(1, (now - glitchStart) / duration);
          const eased = 1 - (1 - t) * (1 - t);
          const remaining = Math.round(jump * (1 - eased));
          if (remaining <= 0) {
            activeOffsets.delete(idx);
            renderWithOffsets();
            scheduleLetter(idx);
            return;
          }
          activeOffsets.set(idx, remaining);
          renderWithOffsets();
          loopRaf = window.requestAnimationFrame(step);
        };
        loopRaf = window.requestAnimationFrame(step);
      }, wait);
      timersRef.current.push(tid);
    };

    const startDelay = window.setTimeout(() => {
      chars.forEach((ch, idx) => {
        if (baseIndexOf(ch) >= 0) scheduleLetter(idx);
      });
    }, intro ? 1200 : 400);
    timersRef.current.push(startDelay);

    return () => {
      window.cancelAnimationFrame(loopRaf);
      clearTimers();
    };
  }, [ambient, intro, reduced, text, clearTimers]);

  return (
    <span
      onMouseEnter={onHover ? () => runDecode(text, 6, 300, 30) : undefined}
      className={cn("inline-block", className)}
    >
      {display}
    </span>
  );
}
