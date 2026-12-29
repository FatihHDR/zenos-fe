import { Equalizer } from "./Equalizer";
import { Icon } from "./Icon";
import { StatusPill, type Status } from "./StatusPill";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import { navigate } from "@/lib/router";

export function TopBar({
  title,
  subtitle,
  index,
  status,
  onMenu,
  showNewChat = false,
}: {
  title: string;
  subtitle?: string;
  index: string;
  status: Status;
  onMenu: () => void;
  showNewChat?: boolean;
}) {
  const { setActiveId } = useChat();
  const { ambientAudio, toggleAmbientAudio, triggerRipple } = usePulse();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.09] bg-black/65 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onMenu}
          className="grid h-9 w-9 place-items-center border border-white/20 text-white/70 transition-colors hover:bg-white hover:text-black lg:hidden"
          aria-label="Buka menu"
        >
          <Icon name="menu" size={16} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[9px] tracking-[0.26em] text-[#686868] sm:inline">
              {index}
            </span>
            <span className="hidden h-1 w-1 rotate-45 bg-white/40 sm:inline-block" />
            <h1 className="truncate pulse-display text-[23px] leading-none tracking-[0.08em] text-white sm:text-[26px]">
              {title}
            </h1>
          </div>
          {subtitle && (
            <p className="mt-1 truncate text-[9px] uppercase tracking-[0.24em] text-[#686868]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleAmbientAudio}
            title={ambientAudio ? "Matikan ambient pulse" : "Aktifkan ambient pulse"}
            className="inline-flex h-8 items-center gap-2 border border-white/15 px-2.5 text-[8.5px] uppercase tracking-[0.22em] text-white/60 transition-colors hover:border-white/50 hover:text-white lg:hidden"
          >
            <Equalizer active={ambientAudio} bars={4} />
          </button>

          <StatusPill status={status} compact />

          {showNewChat && (
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                navigate("/ask");
                triggerRipple();
              }}
              className="pulse-btn hidden items-center gap-2 border border-white/25 px-3.5 py-1.5 text-[9px] font-medium uppercase tracking-[0.24em] text-white/80 sm:inline-flex"
            >
              <Icon name="plus" size={11} />
              Baru
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
