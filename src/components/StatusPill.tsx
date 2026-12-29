import { cn } from "@/lib/format";
import { Equalizer } from "./Equalizer";
import { Icon } from "./Icon";

export type Status = "online" | "offline" | "loading";

const LABEL: Record<Status, string> = {
  online: "Online",
  offline: "Offline",
  loading: "Syncing",
};

export function StatusPill({
  status,
  label,
  compact = false,
}: {
  status: Status;
  label?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.26em] transition-colors",
        status === "online"
          ? "border-white/35 bg-white/[0.04] text-white"
          : "border-white/15 text-white/45",
        compact && "px-2.5 py-1",
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {status === "online" && (
          <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-white" />
        )}
        <span
          className={cn(
            "relative inline-flex h-1.5 w-1.5 rotate-45",
            status === "online"
              ? "bg-white"
              : status === "loading"
                ? "animate-blink bg-white/55"
                : "bg-white/25",
          )}
        />
      </span>
      <span>{label ?? LABEL[status]}</span>
    </span>
  );
}

export function StatusCard({
  status,
  points,
  collection,
}: {
  status: Status;
  points?: number;
  collection?: string;
}) {
  const online = status === "online";
  return (
    <div className="pulse-reticle border border-white/10 bg-black/60 p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[8.5px] uppercase tracking-[0.28em] text-[#686868]">
          Index Signal
        </span>
        <Equalizer active={online} bars={5} className={online ? "text-white" : "text-white/30"} />
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <Icon
          name={online ? "database" : "alert"}
          size={13}
          className={online ? "text-white/80" : "text-white/35"}
        />
        <span className="pulse-display text-[28px] leading-none text-white">
          {online ? (points?.toLocaleString("id-ID") ?? "—") : status === "offline" ? "OFFLINE" : "…"}
        </span>
      </div>
      <p className="mt-2 text-[8.5px] uppercase tracking-[0.22em] text-white/40">
        {online
          ? "chunk terindeks"
          : status === "offline"
            ? "mode demo · api offline"
            : "menghubungkan"}
      </p>
      <p className="mt-1 truncate font-mono text-[9px] text-[#686868]">
        {collection ?? "zenos_hybrid"}
      </p>
    </div>
  );
}
