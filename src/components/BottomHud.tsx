import { Equalizer } from "./Equalizer";
import type { Status } from "./StatusPill";
import { usePulse } from "@/lib/pulseContext";

/**
 * Frameless floating Make Me Pulse bottom corners (.bottom & .bottom-socials)
 * + razor-sharp 3px viewport bottom progress rail (.experience-progress-bar).
 */
export function BottomHud({
  status,
  points,
}: {
  status: Status;
  points?: number;
}) {
  const { busy, holdProgress, ambientAudio, toggleAmbientAudio } = usePulse();

  return (
    <>
      {/* Bottom-Left floating signal telemetry (echoes .bottom-socials) */}
      <div className="pointer-events-none fixed bottom-6 left-6 z-30 hidden items-center gap-3 lg:flex sm:left-10">
        <span className="relative flex h-2 w-2">
          {status === "online" && (
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-white" />
          )}
          <span
            className={
              status === "online"
                ? "relative inline-flex h-2 w-2 rotate-45 bg-white"
                : "relative inline-flex h-2 w-2 rotate-45 bg-white/35"
            }
          />
        </span>
        <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#686868]">
          {status === "online" ? (
            <>
              Live <b className="font-normal text-white">{points?.toLocaleString("id-ID") ?? "223"} Chunks.</b>
            </>
          ) : status === "loading" ? (
            <>
              Syncing <b className="font-normal text-white">Index.</b>
            </>
          ) : (
            <>
              Corpus <b className="font-normal text-white">223 Chunks · Demo.</b>
            </>
          )}
        </span>
      </div>

      {/* Bottom-Right floating credit + Equalizer toggle (exact Pulse .bottom) */}
      <div className="pointer-events-auto fixed bottom-6 right-6 z-30 hidden items-center gap-5 lg:flex sm:right-10">
        <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#686868]">
          Engine by <b className="font-normal text-white">BGE-M3.</b>
        </span>
        <button
          type="button"
          onClick={toggleAmbientAudio}
          aria-pressed={ambientAudio}
          title={ambientAudio ? "Matikan ambient sound" : "Aktifkan ambient sound"}
          className="group flex items-center gap-2 py-1"
        >
          <Equalizer
            active={ambientAudio || busy}
            bars={6}
            className={
              ambientAudio || busy
                ? "text-white"
                : "text-white/55 transition-colors group-hover:text-white"
            }
          />
        </button>
      </div>

      {/* Pulse's iconic bottom viewport 3px progress bar (.experience-progress-bar) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[3px] overflow-hidden bg-transparent">
        {holdProgress > 0 ? (
          <div
            className="h-full bg-white transition-[width] duration-75"
            style={{ width: `${Math.min(100, holdProgress * 100)}%` }}
          />
        ) : busy ? (
          <div className="h-full w-1/3 animate-scan-x bg-white" />
        ) : null}
      </div>
    </>
  );
}
