import { useEffect, useRef } from "react";

/**
 * Ultra-minimal geometric reticle ring that smoothly tracks fine pointers.
 * Morphs into a crisp 45-degree diamond over interactive elements while keeping
 * native cursor ergonomics completely intact.
 */
export function PulseCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canHover =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!canHover || prefersReduced) return;

    const ring = ringRef.current;
    if (!ring) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let raf = 0;

    const isInteractive = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('a, button, [role="button"], input, textarea, select'));
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        cx = tx;
        cy = ty;
        visible = true;
      }
      hovering = isInteractive(e.target);
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;

      const scale = pressed ? 0.72 : hovering ? 1.32 : 1;
      const rotate = hovering ? 45 : 0;

      ring.style.opacity = visible ? (hovering ? "0.85" : "0.4") : "0";
      ring.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`;
      ring.style.borderRadius = hovering ? "0px" : "9999px";

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-6 w-6 border border-white/75 opacity-0 transition-[border-radius,opacity] duration-200 will-change-transform lg:block"
    />
  );
}
