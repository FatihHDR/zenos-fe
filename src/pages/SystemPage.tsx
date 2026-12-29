import { useHealth, useInfo } from "@/hooks/useApi";
import { formatNumber } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { Equalizer } from "@/components/Equalizer";
import { Icon } from "@/components/Icon";
import type { Status } from "@/components/StatusPill";

function SpecRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3 last:border-0">
      <span className="text-[9px] uppercase tracking-[0.28em] text-[#686868]">{k}</span>
      <span className="truncate font-mono text-[11.5px] text-white/85">{v}</span>
    </div>
  );
}

/**
 * Chapter 04 — Frameless Live Signal Telemetry Stage ("Strive").
 * Giant monumental indexed-chunk readout floating directly over the live waveform canvas.
 */
export function SystemPage() {
  const { triggerRipple } = usePulse();
  const { health, error: healthError, loading: healthLoading, refresh: refreshHealth } =
    useHealth(15000);
  const { info, loading: infoLoading, refresh: refreshInfo } = useInfo();

  const status: Status =
    healthLoading && !health
      ? "loading"
      : healthError || !health
        ? "offline"
        : "online";

  const refresh = () => {
    triggerRipple();
    void refreshHealth();
    void refreshInfo();
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col justify-center px-5 pb-28 pt-24 sm:px-10 sm:pt-28">
      {/* Top chapter header + live sync action */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
        <p className="flex items-center gap-3 text-[9px] uppercase tracking-[0.38em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          04 ◇ Live Signal &amp; API Diagnostics
        </p>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <Equalizer active={status === "online"} bars={6} className="text-white" />
            <span
              className={
                status === "online"
                  ? "bg-white px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.26em] text-black"
                  : "border border-white/25 px-2 py-0.5 text-[8.5px] uppercase tracking-[0.26em] text-white/60"
              }
            >
              {status === "online" ? "Online" : status === "loading" ? "Syncing" : "Offline"}
            </span>
          </div>

          <button
            type="button"
            onClick={refresh}
            className="pulse-underline inline-flex items-center gap-2 py-1 text-[9px] font-medium uppercase tracking-[0.28em] text-white/75 hover:text-white"
          >
            <Icon
              name="refresh"
              size={11}
              className={healthLoading || infoLoading ? "animate-spin" : ""}
            />
            Segarkan
          </button>
        </div>
      </div>

      {/* Monumental Centerpiece Signal Numeral */}
      <div className="animate-fade-up py-12 text-center sm:py-16">
        <p className="text-[9.5px] uppercase tracking-[0.42em] text-[#686868]">
          Qdrant Vector Index
        </p>
        <p className="mt-3 pulse-display-thin text-[clamp(86px,18vw,200px)] leading-[0.82] text-white">
          {health ? formatNumber(health.points) : status === "loading" ? "…" : "223"}
        </p>
        <p className="mt-5 text-[10px] uppercase tracking-[0.34em] text-white/70">
          {status === "online" ? (
            <>
              Active Collection{" "}
              <span className="ml-1 bg-white px-2.5 py-0.5 font-mono font-bold text-black">
                {info?.collection ?? health?.collection ?? "zenos"}
              </span>
            </>
          ) : (
            <>
              Backend Offline · Jalankan{" "}
              <code className="ml-1 bg-white px-2 py-0.5 font-mono text-[9.5px] font-bold text-black">
                python scripts/serve.py --port 8000
              </code>
            </>
          )}
        </p>
      </div>

      {/* Frameless Dual Hairline Spec Matrix */}
      <div className="grid gap-10 border-t border-white/15 bg-black/45 pt-8 backdrop-blur-[2px] md:grid-cols-2 md:gap-14">
        <div>
          <p className="mb-3 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.32em] text-white">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Konfigurasi Aktif
          </p>
          <SpecRow k="Provider" v={info?.provider ?? "—"} />
          <SpecRow k="Generator" v={info?.model ?? "—"} />
          <SpecRow k="Reranker" v={info?.reranker ?? "bge-reranker-v2-m3"} />
          <SpecRow
            k="Retrieval Funnel"
            v={info ? `${info.candidates} → ${info.top_n} chunks` : "25 → 5 chunks"}
          />
        </div>

        <div>
          <p className="mb-3 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.32em] text-white">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Jalur Endpoint
          </p>
          <SpecRow k="Status" v={health?.status ?? (status === "offline" ? "offline" : "—")} />
          <SpecRow k="API Base" v={import.meta.env.VITE_API_BASE_URL || "/api (proxy)"} />
          <SpecRow k="Streaming" v="POST /answer/stream (SSE)" />
          <SpecRow k="Search" v="POST /search · GET /health · /info" />
        </div>
      </div>

      {healthError && (
        <p className="mt-6 text-center font-mono text-[9.5px] text-[#686868]">
          Diagnostik: {healthError}
        </p>
      )}
    </div>
  );
}
