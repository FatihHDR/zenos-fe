import type { ReactNode } from "react";
import { useHealth, useInfo } from "@/hooks/useApi";
import { formatNumber } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { Equalizer } from "@/components/Equalizer";
import { Icon, type IconName } from "@/components/Icon";
import { StatusPill, type Status } from "@/components/StatusPill";

function Card({
  icon,
  label,
  value,
  sub,
  tone = "accent",
}: {
  icon: IconName;
  label: string;
  value: string;
  sub?: string;
  tone?: "accent" | "success" | "warn";
}) {
  const toneClass =
    tone === "success" ? "text-white" : tone === "warn" ? "text-white/50" : "text-white/75";
  return (
    <div className="bg-black/80 p-5 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <Icon name={icon} size={13} className={toneClass} />
        <span className="text-[8.5px] uppercase tracking-[0.28em] text-[#686868]">{label}</span>
      </div>
      <p className="mt-3.5 break-words pulse-display text-[28px] leading-[0.98] text-white">
        {value}
      </p>
      {sub && (
        <p className="mt-2 break-all font-mono text-[9px] uppercase tracking-[0.12em] text-white/40">
          {sub}
        </p>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] py-2.5 last:border-0">
      <span className="text-[9px] uppercase tracking-[0.2em] text-[#686868]">{k}</span>
      <span className="truncate font-mono text-[11px] text-white/80">{v}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pulse-reticle border border-white/15 bg-black/75 p-5 backdrop-blur-md">
      <div className="mb-3 flex items-center gap-2.5 border-b border-white/10 pb-3">
        <span className="h-1.5 w-1.5 rotate-45 bg-white" />
        <h3 className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/80">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

export function SystemPage() {
  const { triggerRipple } = usePulse();
  const { health, error: healthError, loading: healthLoading, refresh: refreshHealth } =
    useHealth(15000);
  const { info, error: infoError, loading: infoLoading, refresh: refreshInfo } = useInfo();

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
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="animate-fade-up flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2.5 text-[9px] uppercase tracking-[0.34em] text-[#686868]">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Live Telemetry
          </p>
          <h2 className="mt-4 pulse-display-thin text-[clamp(44px,8vw,82px)] leading-[0.9] text-white">
            Konfigurasi <span className="pulse-outline-text">&amp; Kesehatan</span>
          </h2>
          <p className="mt-4 max-w-xl text-[12px] leading-[1.9] text-white/55">
            Diagnostik langsung dari endpoint{" "}
            <span className="font-mono text-white/85">/info</span> dan{" "}
            <span className="font-mono text-white/85">/health</span>.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Equalizer active={status === "online"} bars={5} className="mr-1 text-white" />
          <StatusPill status={status} />
          <button
            type="button"
            onClick={refresh}
            className="pulse-btn inline-flex items-center gap-2 border border-white/25 px-3.5 py-2 text-[9px] font-medium uppercase tracking-[0.24em] text-white/80"
          >
            <Icon
              name="refresh"
              size={12}
              className={healthLoading || infoLoading ? "animate-spin" : ""}
            />
            Segarkan
          </button>
        </div>
      </div>

      {status === "offline" && (
        <div className="pulse-reticle mt-6 flex items-start gap-4 border border-white/30 bg-black/80 p-5 backdrop-blur-md">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center bg-white text-black">
            <Icon name="alert" size={14} />
          </span>
          <div className="text-[12px] leading-relaxed text-white/65">
            <p className="pulse-display text-[20px] leading-none text-white">
              Backend Belum Terjangkau
            </p>
            <p className="mt-2 text-white/55">
              Jalankan FastAPI server lalu segarkan halaman ini:{" "}
              <code className="bg-white/10 px-2 py-0.5 font-mono text-[10.5px] text-white">
                python scripts/serve.py --port 8000
              </code>
            </p>
            {healthError && (
              <p className="mt-2 break-all font-mono text-[10px] text-[#686868]">{healthError}</p>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-px border border-white/15 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          icon="database"
          label="Korpus"
          value={health ? `${formatNumber(health.points)}` : "—"}
          sub={health ? "chunk terindeks" : "tidak tersedia"}
          tone="success"
        />
        <Card
          icon="system"
          label="Generator"
          value={info?.model ?? "—"}
          sub={info ? info.provider : infoError ? "offline" : "memuat…"}
        />
        <Card
          icon="layers"
          label="Reranker"
          value={info?.reranker ?? "—"}
          sub={info ? `${info.candidates} → ${info.top_n} chunk` : "—"}
        />
        <Card
          icon="target"
          label="Collection"
          value={info?.collection ?? health?.collection ?? "—"}
          sub={health?.status ? `status: ${health.status}` : "—"}
          tone="warn"
        />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Section title="Konfigurasi Aktif">
          <Row k="LLM provider" v={info?.provider ?? "—"} />
          <Row k="LLM model" v={info?.model ?? "—"} />
          <Row k="Reranker" v={info?.reranker ?? "—"} />
          <Row k="Kandidat hybrid" v={info ? String(info.candidates) : "—"} />
          <Row k="Chunk konteks" v={info ? String(info.top_n) : "—"} />
          <Row k="Collection" v={info?.collection ?? "—"} />
        </Section>

        <Section title="Kesehatan & Jalur">
          <Row k="Status" v={health?.status ?? "—"} />
          <Row k="Points" v={health ? formatNumber(health.points) : "—"} />
          <Row k="Collection" v={health?.collection ?? "—"} />
          <Row k="API base" v={import.meta.env.VITE_API_BASE_URL || "/api (proxy)"} />
          <div className="mt-4 grid grid-cols-2 gap-1.5">
            {["GET /health", "GET /info", "POST /search", "POST /answer/stream"].map((e) => (
              <span
                key={e}
                className="border border-white/15 bg-white/[0.02] px-2.5 py-1.5 font-mono text-[9px] text-white/60"
              >
                {e}
              </span>
            ))}
          </div>
        </Section>
      </div>

      <p className="mt-5 flex items-center gap-2 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
        <span className="h-1 w-1 rotate-45 bg-white/50" />
        Telemetri disegarkan otomatis tiap 15 detik
      </p>
    </div>
  );
}
