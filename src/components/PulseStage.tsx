import { useEffect, useRef } from "react";
import { usePulse } from "@/lib/pulseContext";
import type { Route } from "@/lib/router";

interface Ripple {
  born: number;
  duration: number;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  size: number;
  phase: number;
}

interface Cube3D {
  x: number;
  y: number;
  z: number;
  size: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
}

type Vec3 = [number, number, number];

const CUBE_VERTS: Vec3[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const CUBE_EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

// Golden ratio icosahedron vertices & edges for About ("Proud") crystal sculpture
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_RAW: Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
const ICO_VERTS: Vec3[] = ICO_RAW.map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});
const ICO_EDGES: Array<[number, number]> = [];
for (let i = 0; i < ICO_VERTS.length; i++) {
  for (let j = i + 1; j < ICO_VERTS.length; j++) {
    const d = Math.hypot(
      ICO_VERTS[i][0] - ICO_VERTS[j][0],
      ICO_VERTS[i][1] - ICO_VERTS[j][1],
      ICO_VERTS[i][2] - ICO_VERTS[j][2],
    );
    if (d < 1.15) ICO_EDGES.push([i, j]);
  }
}

function rotate3D(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  let [x, y, z] = v;
  // Rotate X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  y = y1;
  z = z1;
  // Rotate Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = x * cy + z * sy;
  const z2 = -x * sy + z * cy;
  x = x2;
  z = z2;
  // Rotate Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return [x * cz - y * sz, x * sz + y * cz, z];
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
    data[i + 3] = Math.floor(Math.random() * 20);
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

/**
 * Full-bleed 5-chapter interactive 3D Make Me Pulse canvas engine:
 *  - ask:     Concentric 3D parallax rings + inscribed square + diagonal X + starburst + 45° progress diamond
 *  - search:  3D field of rotating wireframe monolith cubes ("Work Hard")
 *  - library: 223-node orbital constellation & sweeping celestial arcs ("Dream Big")
 *  - system:  Live multi-harmonic signal wave terrain & Lissajous oscilloscope ("Strive")
 *  - about:   Monumental 3D rotating icosahedron crystal + orbiting satellites ("Proud")
 */
export function PulseStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scene, busy, heroMode, holdProgress, rippleCount, glitchCount, transition } = usePulse();

  const stateRef = useRef<{
    scene: Route;
    busy: boolean;
    heroMode: boolean;
    holdProgress: number;
    transitionPhase: "idle" | "in" | "out";
  }>({ scene, busy, heroMode, holdProgress, transitionPhase: transition.phase });

  const ripplesRef = useRef<Ripple[]>([]);
  const prevRippleCount = useRef(rippleCount);
  const prevGlitchCount = useRef(glitchCount);
  const glitchSpikeRef = useRef(0);
  const cameraPunchRef = useRef(0);
  const prevSceneRef = useRef<Route>(scene);

  useEffect(() => {
    if (scene !== prevSceneRef.current) {
      prevSceneRef.current = scene;
      cameraPunchRef.current = 1;
      glitchSpikeRef.current = 1;
    }
    stateRef.current = {
      scene,
      busy,
      heroMode,
      holdProgress,
      transitionPhase: transition.phase,
    };
  }, [scene, busy, heroMode, holdProgress, transition.phase]);

  useEffect(() => {
    if (rippleCount !== prevRippleCount.current) {
      prevRippleCount.current = rippleCount;
      ripplesRef.current.push({ born: performance.now(), duration: 1500 });
      if (ripplesRef.current.length > 6) ripplesRef.current.shift();
    }
  }, [rippleCount]);

  useEffect(() => {
    if (glitchCount !== prevGlitchCount.current) {
      prevGlitchCount.current = glitchCount;
      glitchSpikeRef.current = 1;
    }
  }, [glitchCount]);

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

    // Seed 140 orbital / stardust particles
    const stars: StarParticle[] = Array.from({ length: 140 }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.4,
      y: (Math.random() - 0.5) * 2.0,
      z: (Math.random() - 0.5) * 2.0,
      speed: 0.00025 + (i % 7) * 0.00009,
      size: i % 9 === 0 ? 2.1 : 1.1,
      phase: Math.random() * Math.PI * 2,
    }));

    // Seed 18 3D monolith cubes for Explore ("Work Hard")
    const cubes: Cube3D[] = Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const ring = i % 2 === 0 ? 0.85 : 1.35;
      return {
        x: Math.cos(angle) * ring + (Math.random() - 0.5) * 0.35,
        y: Math.sin(angle) * ring * 0.72 + (Math.random() - 0.5) * 0.3,
        z: -0.6 + (i % 5) * 0.32,
        size: 0.09 + (i % 4) * 0.032,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: 0.004 + (i % 3) * 0.002,
        vry: 0.005 + (i % 4) * 0.002,
      };
    });

    const targetMouse = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };
    let mouseVel = 0;

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
      mouseVel = Math.min(1.5, mouseVel + Math.hypot(nx - targetMouse.x, ny - targetMouse.y) * 2.2);
      targetMouse.x = nx;
      targetMouse.y = ny;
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
    let focusIntensity = stateRef.current.heroMode ? 1.0 : 0.42;
    let diamondProgress = 0;
    let glitchAmp = 0;
    let warpEnergy = 0;
    let nextAmbientGlitch = performance.now() + 2600;

    // Exact Pulse Home Z-layers — crisp luminous strokes
    const CIRCLES = [
      { z: 1.5, scale: 1.72, lw: 0.85, a: 0.14 },
      { z: 1.3, scale: 1.42, lw: 0.9, a: 0.16 },
      { z: 1.1, scale: 1.24, lw: 1.0, a: 0.18 },
      { z: 0.8, scale: 0.98, lw: 1.75, a: 0.27 },
      { z: 0.2, scale: 0.78, lw: 1.15, a: 0.24 },
      { z: 0.18, scale: 0.755, lw: 0.75, a: 0.14 },
      { z: 0.1, scale: 0.65, lw: 1.0, a: 0.22 },
      { z: -0.4, scale: 0.46, lw: 1.45, a: 0.26 },
    ];

    const drawFrame = (now: number) => {
      frame += 1;
      const {
        scene: activeScene,
        busy: isBusy,
        heroMode: isHero,
        holdProgress: hold,
        transitionPhase,
      } = stateRef.current;

      mouse.x += (targetMouse.x - mouse.x) * 0.08;
      mouse.y += (targetMouse.y - mouse.y) * 0.08;
      mouseVel *= 0.94;
      cameraPunchRef.current *= 0.89;

      const targetWarp =
        transitionPhase === "in"
          ? 1.0
          : transitionPhase === "out"
            ? 0.35
            : hold > 0.05
              ? hold * 0.85
              : 0;
      warpEnergy += (targetWarp - warpEnergy) * (targetWarp > warpEnergy ? 0.24 : 0.08);

      const targetIntensity =
        activeScene === "ask"
          ? isHero
            ? 1.0
            : isBusy
              ? 0.68
              : 0.34
          : activeScene === "library" || activeScene === "system"
            ? 0.88
            : 0.62;
      focusIntensity += (targetIntensity - focusIntensity) * 0.06;

      const targetDiamond =
        hold > 0
          ? hold
          : isBusy
            ? (Math.sin(now * 0.0036) * 0.5 + 0.5) * 0.72 + 0.28
            : 0;
      diamondProgress += (targetDiamond - diamondProgress) * 0.14;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const warpZoom =
        transitionPhase === "in"
          ? 1 + warpEnergy * 0.42
          : 1 - cameraPunchRef.current * 0.16 + warpEnergy * 0.14;
      const unit = Math.min(width, height) * 0.46 * warpZoom;

      // Dramatic ambient spotlight breathing behind geometry
      const spotlight = ctx.createRadialGradient(
        cx + mouse.x * 48,
        cy + mouse.y * 48,
        unit * 0.02,
        cx,
        cy,
        unit * 2.1,
      );
      const glow = (0.095 + hold * 0.08 + (isBusy ? 0.04 : 0) + mouseVel * 0.02) * focusIntensity;
      spotlight.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.24, glow).toFixed(4)})`);
      spotlight.addColorStop(0.45, `rgba(255, 255, 255, ${(glow * 0.32).toFixed(4)})`);
      spotlight.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = spotlight;
      ctx.fillRect(0, 0, width, height);

      const projectZ = (z: number) => {
        const cam = 3.5;
        const p = cam / (cam - z * 0.72);
        const parallax = (z + 0.55) * 28;
        return {
          x: cx - mouse.x * parallax,
          y: cy - mouse.y * parallax,
          p,
        };
      };

      const breathe = prefersReduced ? 0 : Math.sin(now * 0.0009) * 0.015;
      const expand = 1 + hold * 0.14 + (isBusy ? Math.sin(now * 0.0045) * 0.022 : 0);

      // ================================================================
      // SCENE 01: ASK — Iconic Make Me Pulse 3D Sacred Geometry Stage
      // ================================================================
      if (activeScene === "ask") {
        // Multi-depth concentric circles
        for (let i = 0; i < CIRCLES.length; i++) {
          const c = CIRCLES[i];
          const pr = projectZ(c.z);
          const r = unit * c.scale * pr.p * (1 + breathe * (i % 2 === 0 ? 1 : -1)) * expand;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, Math.max(1, r), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(c.a * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = c.lw;
          ctx.stroke();
        }

        // Outer architectural square (z = 0.5)
        {
          const pr = projectZ(0.5);
          const half = unit * 0.72 * pr.p * expand;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.2 * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = 1.0;
          ctx.strokeRect(pr.x - half, pr.y - half, half * 2, half * 2);
        }

        // Central diagonal crosshair X + radial registration ticks + starburst (z = -0.1)
        {
          const pr = projectZ(-0.1);
          const arm = unit * 0.76 * pr.p * expand;
          ctx.save();
          ctx.translate(pr.x, pr.y);

          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.15 * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(-arm, -arm);
          ctx.lineTo(arm, arm);
          ctx.moveTo(arm, -arm);
          ctx.lineTo(-arm, arm);
          ctx.stroke();

          // Cardinal ticks + micro compass notches around main ring
          const ringR = unit * 0.98 * pr.p * expand;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.34 * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let k = 0; k < 12; k++) {
            const ang = (k / 12) * Math.PI * 2 + (prefersReduced ? 0 : now * 0.00003);
            const len = k % 3 === 0 ? 18 : 7;
            ctx.moveTo(Math.cos(ang) * ringR, Math.sin(ang) * ringR);
            ctx.lineTo(Math.cos(ang) * (ringR + len), Math.sin(ang) * (ringR + len));
          }
          ctx.stroke();

          // Pulse's interactive center starburst rays when pointer approaches center or holding
          const distFromCenter = Math.hypot(mouse.x, mouse.y);
          const starAlpha =
            Math.max(hold, Math.max(0, 1 - distFromCenter * 1.35)) * 0.38 * focusIntensity;
          if (starAlpha > 0.02) {
            const rayCount = 24;
            ctx.strokeStyle = `rgba(255, 255, 255, ${starAlpha.toFixed(4)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            for (let r = 0; r < rayCount; r++) {
              const a = (r / rayCount) * Math.PI * 2 + now * 0.00018;
              const inner = unit * 0.42;
              const outer = unit * (0.64 + (r % 2) * 0.14 + hold * 0.25);
              ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
              ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // Dashed depth reticle square (z = -0.8)
        {
          const pr = projectZ(-0.8);
          const half = unit * 0.96 * pr.p;
          ctx.save();
          ctx.setLineDash([5, 11]);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.18 * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = 0.9;
          ctx.strokeRect(pr.x - half, pr.y - half, half * 2, half * 2);
          ctx.restore();
        }

        // Center 45° Rotating Diamond Progress Frame (exact Pulse progressSquare)
        {
          const pr = projectZ(0);
          const half = unit * 0.54 * pr.p * (1 + hold * 0.09);
          const rot = Math.PI / 4 + (prefersReduced ? 0 : now * 0.00007);

          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(rot);

          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.15 * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = 0.9;
          ctx.strokeRect(-half, -half, half * 2, half * 2);

          if (diamondProgress > 0.01) {
            const perim = half * 8;
            ctx.beginPath();
            ctx.rect(-half, -half, half * 2, half * 2);
            ctx.setLineDash([perim * diamondProgress, perim]);
            ctx.lineDashOffset = isBusy && hold === 0 ? -(now * 0.24) : 0;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(0.92 * Math.min(1, diamondProgress + 0.25)).toFixed(3)})`;
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // ================================================================
      // SCENE 02: SEARCH — "Work Hard" 3D Wireframe Monolith Cube Field
      // ================================================================
      if (activeScene === "search") {
        const speedBoost = isBusy ? 3.2 : 1.0;
        for (let i = 0; i < cubes.length; i++) {
          const cube = cubes[i];
          if (!prefersReduced) {
            cube.rx += cube.vrx * speedBoost;
            cube.ry += cube.vry * speedBoost;
          }
          const camZ = 3.2;
          const cz = cube.z + Math.sin(now * 0.0006 + i) * 0.14;
          const scaleP = camZ / (camZ - cz);
          const px = cx + (cube.x * unit * 1.18 - mouse.x * 42 * (cz + 1)) * scaleP;
          const py = cy + (cube.y * unit * 1.15 - mouse.y * 42 * (cz + 1)) * scaleP;
          const sz = cube.size * unit * scaleP;

          const pts: Array<[number, number]> = CUBE_VERTS.map((v) => {
            const rv = rotate3D(v, cube.rx + mouse.y * 0.4, cube.ry + mouse.x * 0.4, cube.rz);
            const vp = 2.6 / (2.6 - rv[2] * 0.55);
            return [px + rv[0] * sz * vp, py + rv[1] * sz * vp];
          });

          const alpha = (0.14 + (cz + 0.8) * 0.13) * focusIntensity;
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0.05, alpha).toFixed(4)})`;
          ctx.lineWidth = cz > 0.2 ? 1.2 : 0.75;
          ctx.beginPath();
          for (const [a, b] of CUBE_EDGES) {
            ctx.moveTo(pts[a][0], pts[a][1]);
            ctx.lineTo(pts[b][0], pts[b][1]);
          }
          ctx.stroke();
        }
      }

      // ================================================================
      // SCENE 03: LIBRARY — "Dream Big" 223-Chunk Celestial Orbital Field
      // ================================================================
      if (activeScene === "library") {
        // Large tilted orbital ellipses
        for (let ring = 0; ring < 4; ring++) {
          ctx.save();
          ctx.translate(cx - mouse.x * (16 + ring * 10), cy - mouse.y * (16 + ring * 10));
          ctx.rotate((ring * Math.PI) / 5 + (prefersReduced ? 0 : now * 0.00008 * (ring % 2 ? 1 : -1)));
          ctx.beginPath();
          ctx.ellipse(0, 0, unit * (0.75 + ring * 0.28), unit * (0.28 + ring * 0.14), 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${((0.22 - ring * 0.03) * focusIntensity).toFixed(4)})`;
          ctx.lineWidth = ring === 0 ? 1.3 : 0.8;
          ctx.stroke();
          ctx.restore();
        }

        // Orbiting chunk constellation nodes with delicate connections
        const nodes: Array<{ x: number; y: number; a: number }> = [];
        for (let i = 0; i < 64; i++) {
          const t = (i / 64) * Math.PI * 2 + (prefersReduced ? 0 : now * 0.00018 * (1 + (i % 3) * 0.35));
          const rad = unit * (0.45 + (i % 5) * 0.22);
          const x = cx + Math.cos(t) * rad - mouse.x * 26;
          const y = cy + Math.sin(t) * rad * 0.52 + Math.sin(t * 2 + i) * 38 - mouse.y * 20;
          nodes.push({ x, y, a: (0.2 + (i % 4) * 0.12) * focusIntensity });
          ctx.fillStyle = `rgba(255, 255, 255, ${nodes[i].a.toFixed(3)})`;
          ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
        }

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.08 * focusIntensity).toFixed(4)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let i = 0; i < nodes.length - 1; i++) {
          const d = Math.hypot(nodes[i].x - nodes[i + 1].x, nodes[i].y - nodes[i + 1].y);
          if (d < 160) {
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
          }
        }
        ctx.stroke();
      }

      // ================================================================
      // SCENE 04: SYSTEM — "Strive" Live Signal Waveform & Lissajous Pulse
      // ================================================================
      if (activeScene === "system") {
        const layers = 9;
        for (let l = 0; l < layers; l++) {
          const norm = l / (layers - 1);
          const baseY = cy + (norm - 0.5) * height * 0.48 - mouse.y * 24;
          const amp = (24 + Math.sin(norm * Math.PI) * 58) * (1 + mouseVel * 0.45);
          const freq = 0.0042 + l * 0.00055;
          const speed = (prefersReduced ? 0 : now * 0.0014) + l * 0.7;

          ctx.beginPath();
          for (let x = 0; x <= width; x += 10) {
            const env = Math.sin((x / Math.max(width, 1)) * Math.PI);
            const y =
              baseY +
              (Math.sin(x * freq + speed + mouse.x * 2) * 0.65 +
                Math.sin(x * freq * 2.3 - speed * 1.4) * 0.35) *
                amp *
                env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          const alpha = (0.07 + Math.sin(norm * Math.PI) * 0.24) * focusIntensity;
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
          ctx.lineWidth = l === 4 ? 1.5 : 0.85;
          ctx.stroke();
        }
      }

      // ================================================================
      // SCENE 05: ABOUT — "Proud" Monumental 3D Rotating Icosahedron Crystal
      // ================================================================
      if (activeScene === "about") {
        const rx = (prefersReduced ? 0.35 : now * 0.00028) + mouse.y * 0.65;
        const ry = (prefersReduced ? 0.6 : now * 0.00042) + mouse.x * 0.65;
        const rz = prefersReduced ? 0 : now * 0.00014;
        const rad = unit * 0.82;

        const pts: Array<[number, number, number]> = ICO_VERTS.map((v) => {
          const rv = rotate3D(v, rx, ry, rz);
          const vp = 3.0 / (3.0 - rv[2] * 0.85);
          return [cx + rv[0] * rad * vp, cy + rv[1] * rad * vp, rv[2]];
        });

        // Outer halo circle
        ctx.beginPath();
        ctx.arc(cx - mouse.x * 16, cy - mouse.y * 16, unit * 1.12, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.14 * focusIntensity).toFixed(4)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        // Crystal edges shaded by depth
        for (const [a, b] of ICO_EDGES) {
          const zAvg = (pts[a][2] + pts[b][2]) * 0.5;
          const alpha = (0.12 + (zAvg + 1) * 0.16) * focusIntensity;
          ctx.beginPath();
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
          ctx.lineWidth = zAvg > 0 ? 1.35 : 0.7;
          ctx.stroke();
        }

        // Bright diamond vertex markers
        for (const [x, y, z] of pts) {
          const s = z > 0 ? 3.2 : 1.8;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = `rgba(255, 255, 255, ${((0.25 + (z + 1) * 0.3) * focusIntensity).toFixed(3)})`;
          ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
          ctx.restore();
        }
      }

      // ================================================================
      // SHARED: 3D Stardust + Hyper-Warp Radial Streaks + Shockwave Ripples
      // ================================================================
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const prevZ = s.z;
        if (!prefersReduced) {
          const speedMult = isBusy ? 4.5 : 1 + hold * 7 + warpEnergy * 16;
          s.z += s.speed * speedMult;
          if (s.z > 1.25) s.z = -1.2;
        }
        const sp = 2.6 / (2.6 - s.z);
        const sx = cx + s.x * unit * sp - mouse.x * (s.z + 1.2) * 18;
        const sy = cy + s.y * unit * sp - mouse.y * (s.z + 1.2) * 18;
        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

        const twinkle = 0.55 + Math.sin(now * 0.002 + s.phase) * 0.45;
        const baseAlpha = Math.max(
          0,
          (1 - Math.abs(s.z) / 1.3) * (0.36 + warpEnergy * 0.45) * twinkle * focusIntensity,
        );

        if (warpEnergy > 0.08 && s.z > prevZ) {
          const tailZ = Math.max(-1.2, prevZ - warpEnergy * 0.16);
          const tp = 2.6 / (2.6 - tailZ);
          const tx = cx + s.x * unit * tp - mouse.x * (tailZ + 1.2) * 18;
          const ty = cy + s.y * unit * tp - mouse.y * (tailZ + 1.2) * 18;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.85, baseAlpha).toFixed(3)})`;
          ctx.lineWidth = s.size * (0.7 + warpEnergy * 0.55);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${baseAlpha.toFixed(3)})`;
          ctx.fillRect(sx, sy, s.size, s.size);
        }
      }

      const activeRipples = ripplesRef.current;
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const rip = activeRipples[i];
        const t = (now - rip.born) / rip.duration;
        if (t >= 1) {
          activeRipples.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const r = unit * (0.22 + eased * 1.9);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - t) * 0.5).toFixed(4)})`;
        ctx.lineWidth = 1.6 * (1 - t * 0.6);
        ctx.stroke();
      }

      // Authentic Pulse animated monochrome film grain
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

      // ================================================================
      // DIGITAL GLITCH PASS: Chromatic RGB Echo + Horizontal Slice Tearing
      // (Echoes THREE.DigitalGlitch + bgGlitch/fgGlitch in pulse/script.src.js)
      // ================================================================
      if (!prefersReduced) {
        if (now >= nextAmbientGlitch) {
          glitchSpikeRef.current = Math.max(glitchSpikeRef.current, 0.55 + Math.random() * 0.35);
          nextAmbientGlitch = now + 2600 + Math.random() * 3800;
        }
        glitchSpikeRef.current *= 0.87;
        const targetGlitch = Math.max(
          glitchSpikeRef.current,
          hold > 0.15 ? hold * 0.92 : 0,
          isBusy ? 0.24 : 0,
        );
        glitchAmp += (targetGlitch - glitchAmp) * 0.28;

        if (glitchAmp > 0.08 && canvas.width > 0 && canvas.height > 0) {
          // 1. Chromatic RGB split echo rings around focal center
          const rgbShift = (4 + glitchAmp * 16) * (Math.random() > 0.5 ? 1 : -1);
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.beginPath();
          ctx.arc(cx + rgbShift, cy - rgbShift * 0.25, unit * 0.78 * expand, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 24, 76, ${(0.24 * glitchAmp * focusIntensity).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx - rgbShift, cy + rgbShift * 0.25, unit * 0.78 * expand, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 240, 255, ${(0.24 * glitchAmp * focusIntensity).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();

          // 2. Horizontal slice displacement tearing directly on the rendered canvas
          const sliceCount = Math.floor(2 + glitchAmp * 5);
          for (let s = 0; s < sliceCount; s++) {
            const sy = Math.floor(Math.random() * height);
            const sh = Math.floor(3 + Math.random() * (14 + glitchAmp * 26));
            const dx = (Math.random() - 0.5) * (18 + glitchAmp * 46);
            if (sy + sh < height) {
              ctx.drawImage(
                canvas,
                0,
                Math.floor(sy * dpr),
                canvas.width,
                Math.floor(sh * dpr),
                dx,
                sy,
                width,
                sh,
              );
            }
          }

          // 3. Brief high-contrast digital snow / scanline flecks
          const fleckCount = Math.floor(4 + glitchAmp * 12);
          for (let f = 0; f < fleckCount; f++) {
            const fx = Math.random() * width;
            const fy = Math.random() * height;
            const fw = 12 + Math.random() * 80 * glitchAmp;
            const tone =
              f % 4 === 0
                ? "rgba(0, 240, 255, 0.28)"
                : f % 4 === 1
                  ? "rgba(255, 24, 76, 0.28)"
                  : "rgba(255, 255, 255, 0.26)";
            ctx.fillStyle = tone;
            ctx.fillRect(fx, fy, fw, 1.2);
          }
        }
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
