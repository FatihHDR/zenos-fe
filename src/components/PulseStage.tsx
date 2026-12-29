import { useEffect, useRef } from "react";
import { usePulse } from "@/lib/pulseContext";

interface Ripple {
  born: number;
  duration: number;
}

function createNoiseTile(size = 180): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = Math.floor(Math.random() * 16);
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

/**
 * Full-viewport interactive 3D-parallax sacred geometry stage inspired by Make Me Pulse.
 * Renders multi-depth concentric circles, square frame, diagonal crosshairs,
 * dashed reticle, rotated diamond progress sweep, and subtle monochrome film grain.
 */
export function PulseStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { busy, heroMode, holdProgress, rippleCount } = usePulse();

  const stateRef = useRef({ busy, heroMode, holdProgress });
  const ripplesRef = useRef<Ripple[]>([]);
  const prevRippleCount = useRef(rippleCount);

  useEffect(() => {
    stateRef.current = { busy, heroMode, holdProgress };
  }, [busy, heroMode, holdProgress]);

  useEffect(() => {
    if (rippleCount !== prevRippleCount.current) {
      prevRippleCount.current = rippleCount;
      ripplesRef.current.push({ born: performance.now(), duration: 1400 });
      if (ripplesRef.current.length > 5) {
        ripplesRef.current.shift();
      }
    }
  }, [rippleCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const noiseTile = createNoiseTile(180);
    let noisePattern: CanvasPattern | null = ctx.createPattern(noiseTile, "repeat");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      noisePattern = ctx.createPattern(noiseTile, "repeat");
    };
    resize();

    const targetMouse = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      targetMouse.x = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      targetMouse.y = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    const onMouseLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);

    let raf = 0;
    let frame = 0;
    let grainShiftX = 0;
    let grainShiftY = 0;
    let currentFocusAlpha = stateRef.current.heroMode ? 1 : 0.45;
    let diamondProgress = 0;

    // Exact Pulse Home Z-layers: circles, squares, crosshairs, dashed reticle
    const CIRCLES: Array<{ z: number; scale: number; lineWidth: number; alpha: number }> = [
      { z: 1.5, scale: 1.62, lineWidth: 0.7, alpha: 0.085 },
      { z: 1.3, scale: 1.32, lineWidth: 0.7, alpha: 0.095 },
      { z: 1.1, scale: 1.18, lineWidth: 0.8, alpha: 0.1 },
      { z: 0.8, scale: 0.94, lineWidth: 1.35, alpha: 0.145 },
      { z: 0.2, scale: 0.74, lineWidth: 0.9, alpha: 0.13 },
      { z: 0.18, scale: 0.715, lineWidth: 0.65, alpha: 0.085 },
      { z: 0.1, scale: 0.63, lineWidth: 0.8, alpha: 0.12 },
      { z: -0.4, scale: 0.44, lineWidth: 1.1, alpha: 0.14 },
    ];

    const drawFrame = (now: number) => {
      frame += 1;
      const { busy: isBusy, heroMode: isHero, holdProgress: hold } = stateRef.current;

      // Smooth lerp cursor & visual emphasis
      mouse.x += (targetMouse.x - mouse.x) * 0.075;
      mouse.y += (targetMouse.y - mouse.y) * 0.075;

      const targetAlpha = isHero ? 1.0 : isBusy ? 0.78 : 0.48;
      currentFocusAlpha += (targetAlpha - currentFocusAlpha) * 0.05;

      const targetDiamond = hold > 0 ? hold : isBusy ? (Math.sin(now * 0.003) * 0.5 + 0.5) * 0.75 + 0.25 : 0;
      diamondProgress += (targetDiamond - diamondProgress) * 0.12;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Base pure black
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Offset center slightly right on desktop because of the 272px sidebar
      const sidebarOffset = width >= 1024 ? 136 : 0;
      const cx = width * 0.5 + sidebarOffset * 0.5;
      const cy = height * 0.48;
      const unit = Math.min(width - sidebarOffset, height) * 0.46;

      // Subtle atmospheric center radial bloom (like Pulse's ambient spotlight)
      const grad = ctx.createRadialGradient(
        cx + mouse.x * 24,
        cy + mouse.y * 24,
        unit * 0.05,
        cx,
        cy,
        unit * 1.9,
      );
      const glowStrength = (0.048 + (isBusy ? 0.025 : 0) + hold * 0.04) * currentFocusAlpha;
      grad.addColorStop(0, `rgba(255, 255, 255, ${glowStrength.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(255, 255, 255, ${(glowStrength * 0.35).toFixed(4)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Helper to project a depth layer with perspective parallax
      const project = (z: number) => {
        const cameraDist = 3.6;
        const persp = cameraDist / (cameraDist - z * 0.65);
        const shift = (z + 0.5) * 18;
        return {
          x: cx - mouse.x * shift,
          y: cy - mouse.y * shift,
          p: persp,
        };
      };

      const breathe = prefersReduced ? 0 : Math.sin(now * 0.0008) * 0.012;
      const holdExpand = 1 + hold * 0.08 + (isBusy ? Math.sin(now * 0.004) * 0.015 : 0);

      // 1. Multi-depth Concentric Circles
      for (let i = 0; i < CIRCLES.length; i++) {
        const c = CIRCLES[i];
        const proj = project(c.z);
        const radius = unit * c.scale * proj.p * (1 + breathe * (i % 2 === 0 ? 1 : -1)) * holdExpand;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, Math.max(radius, 1), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(c.alpha * currentFocusAlpha).toFixed(4)})`;
        ctx.lineWidth = c.lineWidth;
        ctx.stroke();
      }

      // 2. Outer Square Frame (z = 0.5)
      {
        const proj = project(0.5);
        const half = unit * 0.72 * proj.p * holdExpand;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.11 * currentFocusAlpha).toFixed(4)})`;
        ctx.lineWidth = 0.85;
        ctx.strokeRect(proj.x - half, proj.y - half, half * 2, half * 2);
      }

      // 3. Central Crosshair X + Cardinal Ticks (z = -0.1)
      {
        const proj = project(-0.1);
        const arm = unit * 0.72 * proj.p * holdExpand;
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.085 * currentFocusAlpha).toFixed(4)})`;
        ctx.lineWidth = 0.75;

        // Diagonal X (echoes facebook_social.jpg inscribed square diagonals)
        ctx.beginPath();
        ctx.moveTo(-arm, -arm);
        ctx.lineTo(arm, arm);
        ctx.moveTo(arm, -arm);
        ctx.lineTo(-arm, arm);
        ctx.stroke();

        // Subtle cardinal registration marks on outer ring
        const tickInner = unit * 0.96 * proj.p;
        const tickOuter = tickInner + 12;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 * currentFocusAlpha).toFixed(4)})`;
        ctx.beginPath();
        // Top, Bottom, Left, Right
        ctx.moveTo(0, -tickInner);
        ctx.lineTo(0, -tickOuter);
        ctx.moveTo(0, tickInner);
        ctx.lineTo(0, tickOuter);
        ctx.moveTo(-tickInner, 0);
        ctx.lineTo(-tickOuter, 0);
        ctx.moveTo(tickInner, 0);
        ctx.lineTo(tickOuter, 0);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Dashed Reticle Square (z = -0.8)
      {
        const proj = project(-0.8);
        const half = unit * 0.95 * proj.p;
        ctx.save();
        ctx.setLineDash([4, 10]);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.095 * currentFocusAlpha).toFixed(4)})`;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(proj.x - half, proj.y - half, half * 2, half * 2);
        ctx.restore();
      }

      // 5. Center 45-degree Diamond Progress Frame (z = 0, echoes Pulse's progressSquare)
      {
        const proj = project(0);
        const half = unit * 0.52 * proj.p * (1 + hold * 0.06);
        const rot = Math.PI / 4 + (prefersReduced ? 0 : now * 0.000045);

        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(rot);

        // Resting faint diamond
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.075 * currentFocusAlpha).toFixed(4)})`;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(-half, -half, half * 2, half * 2);

        // Illuminated progress trace around the diamond perimeter when busy or holding
        if (diamondProgress > 0.01) {
          const perimeter = half * 8;
          ctx.beginPath();
          ctx.rect(-half, -half, half * 2, half * 2);
          ctx.setLineDash([perimeter * diamondProgress, perimeter]);
          ctx.lineDashOffset = isBusy && hold === 0 ? -(now * 0.18) : 0;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.65 * Math.min(1, diamondProgress + 0.2)).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Expanding Pulse Ripples (triggered on send / search / hold burst)
      const activeRipples = ripplesRef.current;
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const rip = activeRipples[i];
        const t = (now - rip.born) / rip.duration;
        if (t >= 1) {
          activeRipples.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const r = unit * (0.28 + eased * 1.65);
        const alpha = (1 - t) * 0.32;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
        ctx.lineWidth = 1.2 * (1 - t * 0.5);
        ctx.stroke();
      }

      // 7. Animated Subtle Monochrome Film Grain (echoes Pulse's noiseBackground)
      if (noisePattern) {
        if (!prefersReduced && frame % 3 === 0) {
          grainShiftX = Math.floor(Math.random() * 180);
          grainShiftY = Math.floor(Math.random() * 180);
        }
        ctx.save();
        ctx.translate(grainShiftX, grainShiftY);
        ctx.fillStyle = noisePattern;
        ctx.fillRect(-grainShiftX, -grainShiftY, width + 180, height + 180);
        ctx.restore();
      }

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReduced) {
      drawFrame(performance.now());
    } else {
      raf = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
