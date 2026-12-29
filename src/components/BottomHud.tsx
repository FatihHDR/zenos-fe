import { Equalizer } from "./Equalizer";
import { usePulse } from "@/lib/pulseContext";

/**
 * Bottom HUD bar & live 3px white edge progress bar faithfully echoing
 * Make Me Pulse's .bottom, .bottom-socials, and .experience-progress-bar.
 */
export function BottomHud() {
  const { busy, holdProgress, ambientAudio, toggleAmbientAudio } = usePulse();

  return (
    <footer className="relative z-30 border-t border-white/[0.08] bg-black/75 backdrop-blur-md">
      <div className="hidden h-9 items-center justify-between px-6 lg:flex">
        <div className="flex items-center gap-3 text-[9.5px] uppercase tracking-[0.22em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white/75" />
          <span>
            Hybrid RAG <b className="font-medium text-white">Dense + Sparse RRF</b>
          </span>
          <span className="text-white/20">·</span>
          <span>
            Citation <b className="font-medium text-white">100% Verified</b>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#686868]">
            Engine by <b className="font-normal text-white">BGE-M3.</b>
          </span>

          <button
            type="button"
            onClick={toggleAmbientAudio}
            aria-pressed={ambientAudio}
            title={ambientAudio ? "Matikan ambient sound" : "Aktifkan ambient sound"}
            className="group flex items-center gap-2.5 text-[9px] uppercase tracking-[0.22em] text-[#686868] transition-colors hover:text-white"
          >
            <span className="text-[8.5px]">{ambientAudio ? "Pulse On" : "Pulse"}</span>
            <Equalizer
              active={ambientAudio || busy}
              bars={6}
              className={ambientAudio || busy ? "text-white" : "text-white/45 group-hover:text-white"}
            />
          </button>
        </div>
      </div>

      {/* Pulse's iconic bottom viewport progress rail (.experience-progress-bar) */}
      <div className="relative h-[3px] w-full overflow-hidden bg-white/[0.06]">
        {holdProgress > 0 ? (
          <div
            className="h-full bg-white transition-[width] duration-75"
            style={{ width: `${Math.min(100, holdProgress * 100)}%` }}
          />
        ) : busy ? (
          <div className="h-full w-1/3 animate-scan-x bg-white" />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        )}
      </div>
    </footer>
  );
}
