import type { IconName } from "./Icon";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { StatusCard, type Status } from "./StatusPill";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import { navigate, type Route } from "@/lib/router";
import { cn, timeAgo, truncate } from "@/lib/format";

const NAV: Array<{ route: Route; label: string; icon: IconName; hint: string }> = [
  { route: "ask", label: "Tanya Jawab", icon: "chat", hint: "Ask" },
  { route: "search", label: "Eksplorasi", icon: "search", hint: "RRF" },
  { route: "library", label: "Korpus", icon: "library", hint: "03 Docs" },
  { route: "system", label: "Sistem", icon: "system", hint: "Live" },
  { route: "about", label: "Tentang", icon: "about", hint: "Spec" },
];

export function Sidebar({
  route,
  open,
  onClose,
  status,
  points,
  collection,
}: {
  route: Route;
  open: boolean;
  onClose: () => void;
  status: Status;
  points?: number;
  collection?: string;
}) {
  const { conversations, activeId, setActiveId, deleteChat } = useChat();
  const { triggerRipple } = usePulse();

  const go = (target: Route) => {
    navigate(`/${target}`);
    triggerRipple();
    onClose();
  };

  const goHome = () => {
    setActiveId(null);
    navigate("/ask");
    triggerRipple();
    onClose();
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-[272px] shrink-0 flex-col border-r border-white/[0.09] bg-black/80 backdrop-blur-md transition-transform duration-300 ease-out lg:static lg:z-20 lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/[0.09] px-5">
        <button type="button" onClick={goHome} aria-label="Zenos Home">
          <Logo />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="grid h-8 w-8 place-items-center border border-white/15 text-white/60 transition-colors hover:bg-white hover:text-black lg:hidden"
          aria-label="Tutup menu"
        >
          <Icon name="close" size={14} />
        </button>
      </div>

      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={goHome}
          className="pulse-btn group flex w-full items-center justify-between border border-white/25 px-3.5 py-2.5 text-left text-white/85"
        >
          <span className="flex items-center gap-2.5 text-[9.5px] font-medium uppercase tracking-[0.26em]">
            <Icon name="plus" size={12} />
            Obrolan Baru
          </span>
          <span className="font-mono text-[9.5px] opacity-45 group-hover:opacity-75">◇</span>
        </button>
      </div>

      <nav className="mt-6 px-3" aria-label="Navigasi utama">
        <p className="px-2.5 pb-2.5 text-[8.5px] uppercase tracking-[0.34em] text-[#686868]">
          Index
        </p>
        <ul className="space-y-0.5">
          {NAV.map((item, idx) => {
            const active = route === item.route;
            return (
              <li key={item.route}>
                <button
                  type="button"
                  onClick={() => go(item.route)}
                  className={cn(
                    "group relative flex w-full items-center gap-3 px-2.5 py-2.5 text-left transition-all duration-200",
                    active
                      ? "bg-white text-black"
                      : "text-white/60 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "pulse-display text-[15px] leading-none",
                      active ? "text-black/60" : "text-white/25 group-hover:text-white/60",
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    name={item.icon}
                    size={14}
                    className={active ? "text-black" : "text-white/40 group-hover:text-white"}
                  />
                  <span className="flex-1 text-[10px] font-medium uppercase tracking-[0.22em]">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[8px] uppercase tracking-[0.16em]",
                      active
                        ? "text-black/55"
                        : "text-white/25 opacity-0 transition-opacity group-hover:opacity-100",
                    )}
                  >
                    {item.hint}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6 flex min-h-0 flex-1 flex-col px-3">
        <div className="flex items-center justify-between px-2.5 pb-2">
          <p className="text-[8.5px] uppercase tracking-[0.34em] text-[#686868]">Riwayat</p>
          <span className="font-mono text-[8.5px] text-white/25">
            {String(conversations.length).padStart(2, "0")}
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
          {conversations.length === 0 ? (
            <p className="px-2.5 py-3 text-[11px] leading-relaxed text-white/30">
              Belum ada riwayat. Ajukan pertanyaan pertamamu.
            </p>
          ) : (
            conversations.slice(0, 14).map((c) => {
              const active = activeId === c.id && route === "ask";
              return (
                <div key={c.id} className="group/item relative">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(c.id);
                      navigate("/ask");
                      triggerRipple();
                      onClose();
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 border-l px-2.5 py-2.5 pr-8 text-left transition-colors",
                      active
                        ? "border-white bg-white/[0.07]"
                        : "border-white/[0.06] hover:border-white/35 hover:bg-white/[0.04]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 transition-colors",
                        active ? "bg-white" : "bg-white/20 group-hover/item:bg-white/60",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "block truncate text-[11px] font-medium tracking-[0.02em]",
                            active ? "text-white" : "text-white/65 group-hover/item:text-white",
                          )}
                        >
                          {truncate(c.title, 28)}
                        </span>
                        {c.demo && (
                          <span className="shrink-0 bg-white/10 px-1 py-px font-mono text-[7px] uppercase tracking-[0.16em] text-white/65">
                            demo
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.14em] text-[#686868]">
                        {timeAgo(c.updatedAt)}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteChat(c.id)}
                    className="absolute right-1.5 top-2.5 grid h-6 w-6 place-items-center text-white/30 opacity-0 transition-opacity hover:text-white group-hover/item:opacity-100"
                    aria-label="Hapus obrolan"
                  >
                    <Icon name="trash" size={11} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="border-t border-white/[0.09] p-4">
        <StatusCard status={status} points={points} collection={collection} />
        <p className="mt-3 text-center text-[8px] uppercase tracking-[0.34em] text-[#686868]">
          Zenos <span className="text-white/60">◇</span> Edition <span className="text-white">2026</span>
        </p>
      </div>
    </aside>
  );
}
