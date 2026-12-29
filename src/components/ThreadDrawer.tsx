import { useEffect } from "react";
import { Equalizer } from "./Equalizer";
import { Icon } from "./Icon";
import type { Status } from "./StatusPill";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import type { Route } from "@/lib/router";
import { cn, timeAgo, truncate } from "@/lib/format";

const CHAPTERS: Array<{ route: Route; idx: string; label: string; tag: string }> = [
  { route: "ask", idx: "01", label: "Ask", tag: "Stage" },
  { route: "search", idx: "02", label: "Explore", tag: "Hybrid RRF" },
  { route: "library", idx: "03", label: "Corpus", tag: "03 Docs" },
  { route: "system", idx: "04", label: "System", tag: "Live Signal" },
  { route: "about", idx: "05", label: "About", tag: "Manifesto" },
];

/**
 * On-demand slide-over obsidian drawer for threads & mobile chapter navigation.
 * Keeps the main 100vh Pulse viewport completely unobstructed until requested.
 */
export function ThreadDrawer({
  open,
  route,
  status,
  points,
  onClose,
}: {
  open: boolean;
  route: Route;
  status: Status;
  points?: number;
  onClose: () => void;
}) {
  const { conversations, activeId, setActiveId, deleteChat } = useChat();
  const { transitionTo, transitionAction } = usePulse();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const go = (target: Route) => {
    onClose();
    if (target !== route) {
      transitionTo(`/${target}`);
    }
  };

  const openHome = () => {
    onClose();
    if (route === "ask") {
      transitionAction(
        { index: "01", title: "ZENOS", subtitle: "HYBRID RAG STAGE" },
        () => setActiveId(null),
      );
    } else {
      transitionTo("/ask", () => setActiveId(null));
    }
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-300",
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
      )}
      aria-hidden={!open}
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        role="presentation"
      />
      <aside
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-white/15 bg-black/95 backdrop-blur-xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
        role="dialog"
        aria-label="Navigasi dan Riwayat"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rotate-45 bg-white" />
            <span className="text-[10px] font-bold uppercase tracking-[0.38em] text-white">
              ZENOS INDEX
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pulse-btn grid h-8 w-8 place-items-center border border-white/20 text-white/70"
            aria-label="Tutup"
          >
            <Icon name="close" size={14} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Chapter links on mobile / tablet */}
          <div className="mb-8 lg:hidden">
            <p className="mb-3 text-[8.5px] uppercase tracking-[0.34em] text-[#686868]">
              Chapters
            </p>
            <div className="border-t border-white/10">
              {CHAPTERS.map((ch) => {
                const active = route === ch.route;
                return (
                  <button
                    key={ch.route}
                    type="button"
                    onClick={() => go(ch.route)}
                    className={cn(
                      "flex w-full items-baseline justify-between border-b border-white/10 py-3 text-left transition-colors",
                      active ? "bg-white px-3 text-black" : "text-white/70 hover:text-white",
                    )}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="pulse-display text-[22px] leading-none opacity-45">
                        {ch.idx}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                        {ch.label}
                      </span>
                    </span>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] opacity-55">
                      {ch.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={openHome}
            className="pulse-btn flex w-full items-center justify-between border border-white/30 px-4 py-3 text-white"
          >
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.28em]">
              + Sesi Baru · Stage
            </span>
            <span className="font-mono text-[10px] opacity-60">◇</span>
          </button>

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[8.5px] uppercase tracking-[0.34em] text-[#686868]">
                Riwayat &amp; Demo
              </p>
              <span className="font-mono text-[8.5px] text-white/35">
                {String(conversations.length).padStart(2, "0")}
              </span>
            </div>

            <div className="border-t border-white/10">
              {conversations.map((c, idx) => {
                const active = activeId === c.id && route === "ask";
                return (
                  <div
                    key={c.id}
                    className="group relative border-b border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (route === "ask") {
                          transitionAction(
                            {
                              index: String(idx + 1).padStart(2, "0"),
                              title: c.demo ? "DEMO" : "THREAD",
                              subtitle: truncate(c.title, 34).toUpperCase(),
                            },
                            () => setActiveId(c.id),
                          );
                        } else {
                          transitionTo("/ask", () => setActiveId(c.id));
                        }
                      }}
                      className={cn(
                        "flex w-full items-start gap-3.5 py-3.5 pr-8 text-left transition-colors",
                        active ? "bg-white px-3 text-black" : "text-white/75 hover:text-white",
                      )}
                    >
                      <span
                        className={cn(
                          "pulse-display text-[20px] leading-none",
                          active ? "text-black/45" : "text-white/25",
                        )}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="block truncate text-[11px] font-medium tracking-[0.04em]">
                            {truncate(c.title, 32)}
                          </span>
                          {c.demo && (
                            <span
                              className={cn(
                                "shrink-0 px-1.5 py-px font-mono text-[7.5px] uppercase tracking-[0.16em]",
                                active
                                  ? "bg-black text-white"
                                  : "bg-white/15 text-white/75",
                              )}
                            >
                              demo
                            </span>
                          )}
                        </span>
                        <span
                          className={cn(
                            "mt-1 block font-mono text-[8px] uppercase tracking-[0.16em]",
                            active ? "text-black/55" : "text-[#686868]",
                          )}
                        >
                          {timeAgo(c.updatedAt)}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteChat(c.id)}
                      className={cn(
                        "absolute right-2 top-3.5 grid h-6 w-6 place-items-center opacity-0 transition-opacity group-hover:opacity-100",
                        active ? "text-black/60 hover:text-black" : "text-white/35 hover:text-white",
                      )}
                      aria-label="Hapus obrolan"
                    >
                      <Icon name="trash" size={11} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-white/10 px-6 py-4">
          <div className="text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
            Signal{" "}
            <b className="font-medium text-white">
              {status === "online"
                ? `${points?.toLocaleString("id-ID") ?? "223"} Chunks`
                : status === "loading"
                  ? "Syncing"
                  : "Demo Mode"}
            </b>
          </div>
          <Equalizer
            active={status === "online"}
            bars={5}
            className={status === "online" ? "text-white" : "text-white/35"}
          />
        </footer>
      </aside>
    </div>
  );
}
