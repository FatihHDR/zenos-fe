import { GlitchText } from "@/components/GlitchText";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import type { Route } from "@/lib/router";
import { cn } from "@/lib/format";

const CHAPTERS: Array<{ route: Route; idx: string; label: string }> = [
  { route: "ask", idx: "01", label: "Ask" },
  { route: "search", idx: "02", label: "Explore" },
  { route: "library", idx: "03", label: "Corpus" },
  { route: "system", idx: "04", label: "System" },
  { route: "about", idx: "05", label: "About" },
];

/**
 * Frameless floating Make Me Pulse corner & chapter navigation.
 * Zero background bar, zero boxed nav buttons — pure floating editorial chrome over the 3D stage.
 */
export function FloatingNav({
  route,
  onOpenThreads,
}: {
  route: Route;
  onOpenThreads: () => void;
}) {
  const { conversations, activeId, setActiveId } = useChat();
  const { transitionTo, transitionAction } = usePulse();

  const go = (target: Route) => {
    if (target === route) return;
    transitionTo(`/${target}`);
  };

  const goHome = () => {
    if (route === "ask" && activeId === null) return;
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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7">
      {/* Top-Left: Minimal floating ZENOS wordmark */}
      <button
        type="button"
        onClick={goHome}
        aria-label="Zenos Stage"
        className="pointer-events-auto group flex items-center gap-3 text-left"
      >
        <span className="h-2 w-2 rotate-45 bg-white transition-transform duration-500 group-hover:rotate-[135deg]" />
        <span className="text-[11px] font-bold uppercase leading-none tracking-[0.46em] text-white">
          <GlitchText text="ZENOS" onHover />
        </span>
      </button>

      {/* Top-Center: Floating chapter rail (desktop) */}
      <nav
        aria-label="Chapters"
        className="pointer-events-auto hidden items-center gap-7 lg:flex"
      >
        {CHAPTERS.map((ch) => {
          const active = route === ch.route;
          return (
            <button
              key={ch.route}
              type="button"
              onClick={() => go(ch.route)}
              data-active={active ? "true" : "false"}
              className={cn(
                "pulse-underline group flex items-baseline gap-2 py-1 text-[9.5px] uppercase tracking-[0.28em] transition-colors",
                active ? "font-semibold text-white" : "text-white/45 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "font-mono text-[8.5px]",
                  active ? "text-white/70" : "text-white/25 group-hover:text-white/55",
                )}
              >
                {ch.idx}
              </span>
              <GlitchText text={ch.label} onHover />
            </button>
          );
        })}
      </nav>

      {/* Top-Right: Floating Threads / Menu trigger */}
      <div className="pointer-events-auto flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenThreads}
          className="pulse-underline group flex items-center gap-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.28em] text-white/75 transition-colors hover:text-white"
        >
          <span className="hidden sm:inline">Threads</span>
          <span className="sm:hidden">Menu</span>
          <span className="bg-white px-1.5 py-[2px] font-mono text-[8.5px] font-bold leading-none text-black">
            {String(conversations.length).padStart(2, "0")}
          </span>
        </button>
      </div>
    </header>
  );
}
