import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Route } from "@/lib/router";

interface PulseContextValue {
  scene: Route;
  setScene: (scene: Route) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
  heroMode: boolean;
  setHeroMode: (value: boolean) => void;
  holdProgress: number;
  setHoldProgress: (value: number) => void;
  rippleCount: number;
  triggerRipple: () => void;
  glitchCount: number;
  triggerGlitch: () => void;
  ambientAudio: boolean;
  toggleAmbientAudio: () => void;
}

const PulseContext = createContext<PulseContextValue | null>(null);

interface AmbientRig {
  ctx: AudioContext;
  master: GainNode;
  oscs: OscillatorNode[];
  lfo: OscillatorNode;
}

function createAmbientRig(): AmbientRig | null {
  try {
    const w = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = w.AudioContext ?? w.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 280;
    filter.Q.value = 1.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const freqs = [65.41, 98.0, 146.83];
    const oscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      gain.gain.value = idx === 0 ? 0.55 : idx === 1 ? 0.28 : 0.14;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      return osc;
    });

    lfo.start();
    filter.connect(master);
    master.connect(ctx.destination);

    return { ctx, master, oscs, lfo };
  } catch {
    return null;
  }
}

export function PulseProvider({ children }: { children: ReactNode }) {
  const [scene, setScene] = useState<Route>("ask");
  const [busy, setBusy] = useState(false);
  const [heroMode, setHeroMode] = useState(true);
  const [holdProgress, setHoldProgress] = useState(0);
  const [rippleCount, setRippleCount] = useState(0);
  const [glitchCount, setGlitchCount] = useState(0);
  const [ambientAudio, setAmbientAudio] = useState(false);
  const rigRef = useRef<AmbientRig | null>(null);

  const triggerGlitch = useCallback(() => {
    setGlitchCount((c) => c + 1);
  }, []);

  const triggerRipple = useCallback(() => {
    setRippleCount((c) => c + 1);
    setGlitchCount((c) => c + 1);
  }, []);

  const toggleAmbientAudio = useCallback(() => {
    setAmbientAudio((prev) => {
      const next = !prev;
      if (next) {
        if (!rigRef.current) {
          rigRef.current = createAmbientRig();
        }
        const rig = rigRef.current;
        if (rig) {
          if (rig.ctx.state === "suspended") {
            void rig.ctx.resume();
          }
          const now = rig.ctx.currentTime;
          rig.master.gain.cancelScheduledValues(now);
          rig.master.gain.setTargetAtTime(0.038, now, 0.35);
        }
      } else if (rigRef.current) {
        const rig = rigRef.current;
        const now = rig.ctx.currentTime;
        rig.master.gain.cancelScheduledValues(now);
        rig.master.gain.setTargetAtTime(0.0001, now, 0.2);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      const rig = rigRef.current;
      if (rig) {
        rig.oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            /* ignore */
          }
        });
        try {
          rig.lfo.stop();
          void rig.ctx.close();
        } catch {
          /* ignore */
        }
        rigRef.current = null;
      }
    };
  }, []);

  const value = useMemo<PulseContextValue>(
    () => ({
      scene,
      setScene,
      busy,
      setBusy,
      heroMode,
      setHeroMode,
      holdProgress,
      setHoldProgress,
      rippleCount,
      triggerRipple,
      glitchCount,
      triggerGlitch,
      ambientAudio,
      toggleAmbientAudio,
    }),
    [
      scene,
      busy,
      heroMode,
      holdProgress,
      rippleCount,
      triggerRipple,
      glitchCount,
      triggerGlitch,
      ambientAudio,
      toggleAmbientAudio,
    ],
  );

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse(): PulseContextValue {
  const ctx = useContext(PulseContext);
  if (!ctx) throw new Error("usePulse must be used within PulseProvider.");
  return ctx;
}
