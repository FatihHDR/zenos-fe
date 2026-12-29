import { useEffect, useRef, useState } from "react";
import type { ChatMessage, Source } from "@/types";
import { streamAnswer } from "@/lib/api";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import { uid } from "@/lib/format";
import { DEMO_CONVERSATIONS } from "@/data/demoChats";
import { AnswerContent } from "@/components/AnswerContent";
import { Equalizer } from "@/components/Equalizer";
import { GlitchText } from "@/components/GlitchText";
import { Icon } from "@/components/Icon";
import { PulseLockup } from "@/components/PulseLockup";
import { SourceDrawer } from "@/components/SourceDrawer";

function Thinking() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-4 py-3">
      <Equalizer active bars={6} className="text-white" />
      <span className="text-[9.5px] uppercase tracking-[0.3em] text-white/65">
        Hybrid RRF &amp; Reranking
        <span className="ml-2 font-mono text-white/35">· {seconds}s</span>
      </span>
    </div>
  );
}

function EvidenceList({
  sources,
  onOpen,
}: {
  sources: Source[];
  onOpen: (chunkId: string) => void;
}) {
  if (sources.length === 0) return null;
  return (
    <div className="mt-6">
      <p className="mb-2.5 flex items-center gap-2 text-[8.5px] uppercase tracking-[0.34em] text-[#686868]">
        <span className="h-1 w-1 rotate-45 bg-white/55" />
        Bukti Sumber ({String(sources.length).padStart(2, "0")})
      </p>
      <div className="border-t border-white/15">
        {sources.slice(0, 5).map((s, i) => (
          <button
            key={s.chunk_id}
            type="button"
            onClick={() => onOpen(s.chunk_id)}
            className="group flex w-full items-center gap-4 border-b border-white/10 px-2 py-3 text-left transition-colors duration-200 hover:bg-white"
          >
            <span className="pulse-display-thin text-[28px] leading-none text-white/30 transition-colors group-hover:text-black/45">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2.5">
                <span className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85 transition-colors group-hover:text-black">
                  {s.source_name?.replace(/\.(md|markdown|pdf|txt)$/i, "")}
                </span>
                <span className="shrink-0 font-mono text-[9px] text-white/40 transition-colors group-hover:text-black/60">
                  PG {s.page_number ?? 1}
                </span>
              </span>
              <span className="mt-0.5 line-clamp-1 block text-[11px] text-white/45 transition-colors group-hover:text-black/65">
                {s.text}
              </span>
            </span>
            <Icon
              name="arrow-right"
              size={13}
              className="shrink-0 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-black"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function VerificationStrip({
  message,
  onInspectAll,
}: {
  message: ChatMessage;
  onInspectAll?: () => void;
}) {
  const badge = message.refused
    ? { cls: "border border-white/35 text-white/80", label: "Menolak Menjawab" }
    : message.grounded
      ? { cls: "bg-white text-black font-bold", label: "Terverifikasi" }
      : { cls: "border border-white/25 text-white/65", label: "Grounding Lemah" };

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <span className={`px-2.5 py-1 text-[8.5px] uppercase tracking-[0.26em] ${badge.cls}`}>
        {badge.label}
      </span>
      {typeof message.ttftMs === "number" && (
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50">
          TTFT{" "}
          {message.ttftMs < 1000
            ? `${Math.round(message.ttftMs)}ms`
            : `${(message.ttftMs / 1000).toFixed(1)}s`}
        </span>
      )}
      {message.citations && message.citations.length > 0 && (
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50">
          ◇ {message.citations.length} Sitasi
        </span>
      )}
      {onInspectAll && message.sources && message.sources.length > 0 && (
        <button
          type="button"
          onClick={onInspectAll}
          className="pulse-underline ml-auto text-[9px] font-medium uppercase tracking-[0.26em] text-white/75 hover:text-white"
        >
          Inspect Evidence →
        </button>
      )}
    </div>
  );
}

/**
 * Exact Make Me Pulse "CLICK & HOLD" interaction:
 * holding charges the center 3D diamond progress square + bottom 3px bar,
 * flips label to solid white HOLD -> READY, and fires a shockwave ripple into a verified demo.
 */
function ClickHoldDemo({ onTrigger }: { onTrigger: () => void }) {
  const { setHoldProgress, triggerRipple } = usePulse();
  const [holding, setHolding] = useState(false);
  const [ready, setReady] = useState(false);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);
  const firedRef = useRef<boolean>(false);

  const stopHold = () => {
    window.cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setHoldProgress(0);
    if (!firedRef.current) setReady(false);
  };

  const startHold = () => {
    firedRef.current = false;
    setHolding(true);
    setReady(false);
    startRef.current = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / 680);
      setHoldProgress(p);
      if (p >= 1) {
        firedRef.current = true;
        setReady(true);
        setHolding(false);
        triggerRipple();
        window.setTimeout(() => {
          setHoldProgress(0);
          onTrigger();
        }, 180);
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      setHoldProgress(0);
    };
  }, [setHoldProgress]);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerRipple();
          onTrigger();
        }
      }}
      className="group relative inline-flex select-none items-center justify-center py-1.5 text-[11px] font-medium uppercase tracking-[0.38em] text-white"
    >
      {ready ? (
        <span className="bg-white px-5 py-1 font-bold text-black">
          <GlitchText text="READY" intro staggerMs={25} />
        </span>
      ) : holding ? (
        <span className="bg-white px-5 py-1 font-bold text-black">
          <GlitchText text="HOLD" intro staggerMs={25} />
        </span>
      ) : (
        <span className="pulse-underline text-white/85 group-hover:text-white">
          <GlitchText text="CLICK & HOLD" onHover />
        </span>
      )}
    </button>
  );
}

/**
 * Full-bleed 100dvh Make Me Pulse Hero Stage.
 * Zero sidebars, zero card grids — massive breathing room around the 3D-tilting centerpiece.
 */
function PulseHeroStage({
  input,
  onInput,
  onSubmit,
  onOpenDemo,
}: {
  input: string;
  onInput: (val: string) => void;
  onSubmit: (q: string) => void;
  onOpenDemo: (id: string) => void;
}) {
  return (
    <div className="pulse-stage-enter relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-24 text-center">
      {/* Centered 3D-tilting Make Me Pulse monolith */}
      <div className="animate-fade-up flex flex-col items-center">
        <PulseLockup size="hero" />

        {/* Pulse wish-line cadence: "VERIFIED CITATIONS FOR [ 223 CHUNKS ]" */}
        <p className="mt-9 text-[10.5px] uppercase tracking-[0.34em] text-white/75 sm:text-[12px]">
          Verified Citations For{" "}
          <span className="ml-1 inline-block bg-white px-2.5 py-0.5 font-bold text-black">
            223 CHUNKS
          </span>
        </p>

        {/* Frameless razor-thin floating prompt line */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(input);
          }}
          className="group mt-10 flex w-full max-w-lg items-center gap-3 border-b border-white/30 pb-2.5 transition-colors duration-300 focus-within:border-white"
        >
          <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-white/60 transition-transform duration-300 group-focus-within:rotate-[135deg] group-focus-within:bg-white" />
          <input
            value={input}
            onChange={(e) => onInput(e.target.value)}
            placeholder="Tanyakan sesuatu pada korpus…"
            className="w-full bg-transparent text-center text-[13px] tracking-[0.12em] text-white outline-none placeholder:uppercase placeholder:tracking-[0.28em] placeholder:text-white/30 sm:text-[14px]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Kirim pertanyaan"
            className="shrink-0 text-white/80 transition-all hover:translate-x-0.5 hover:text-white disabled:opacity-20"
          >
            <Icon name="arrow-right" size={16} />
          </button>
        </form>

        {/* Iconic Make Me Pulse CLICK & HOLD interaction */}
        <div className="mt-9 flex flex-col items-center gap-2">
          <ClickHoldDemo onTrigger={() => onOpenDemo(DEMO_CONVERSATIONS[0].id)} />
          <span className="text-[8.5px] uppercase tracking-[0.32em] text-[#686868]">
            Tahan untuk pratinjau terverifikasi
          </span>
        </div>

        {/* Whisper-minimal single-line demo switcher (zero boxes/cards) */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
          {DEMO_CONVERSATIONS.map((demo, idx) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => onOpenDemo(demo.id)}
              className="pulse-underline group flex items-baseline gap-2 py-0.5 text-[9px] uppercase tracking-[0.26em] text-white/45 transition-colors hover:text-white"
            >
              <span className="font-mono text-[8px] text-white/25 group-hover:text-white/65">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{demo.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AskPage({ onOpenThreads }: { onOpenThreads: () => void }) {
  const { active, activeId, newChat, setActiveId, setMessages } = useChat();
  const { setBusy, setHeroMode, triggerRipple, transitionAction } = usePulse();
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [drawerSources, setDrawerSources] = useState<Source[]>([]);
  const [drawerChunk, setDrawerChunk] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const messages = active?.messages ?? [];

  useEffect(() => {
    setHeroMode(messages.length === 0);
    return () => setHeroMode(false);
  }, [messages.length, setHeroMode]);

  useEffect(() => {
    setBusy(isStreaming);
    return () => setBusy(false);
  }, [isStreaming, setBusy]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, messages[messages.length - 1]?.content]);

  const patch = (convId: string, msgId: string, fn: (m: ChatMessage) => ChatMessage) => {
    setMessages(convId, (msgs) => msgs.map((m) => (m.id === msgId ? fn(m) : m)));
  };

  const submit = async (raw: string) => {
    const query = raw.trim();
    if (!query || isStreaming) return;

    setInput("");
    triggerRipple();
    const convId = activeId ?? newChat();
    const userId = uid();
    const asstId = uid();
    const now = Date.now();

    setMessages(convId, (msgs) => [
      ...msgs,
      { id: userId, role: "user", content: query, createdAt: now },
      { id: asstId, role: "assistant", content: "", streaming: true, createdAt: now },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      await streamAnswer(
        query,
        {
          onDelta: (text) =>
            patch(convId, asstId, (m) => ({ ...m, content: m.content + text })),
          onDone: (done) =>
            patch(convId, asstId, (m) => ({
              ...m,
              streaming: false,
              ttftMs: done.ttft_ms,
              grounded: done.grounded,
              refused: done.refused,
              citations: done.citations,
              sources: done.sources ?? [],
            })),
        },
        controller.signal,
      );
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        patch(convId, asstId, (m) => ({
          ...m,
          streaming: false,
          content: m.content || "_Dihentikan._",
        }));
      } else {
        patch(convId, asstId, (m) => ({
          ...m,
          streaming: false,
          error: true,
          content: m.content || (err as Error).message,
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();

  const openSources = (sources: Source[], chunkId?: string) => {
    setDrawerSources(sources);
    setDrawerChunk(chunkId ?? sources[0]?.chunk_id ?? null);
    setDrawerOpen(true);
  };

  const openFromCitation = (message: ChatMessage, source: Source) => {
    openSources(message.sources ?? [], source.chunk_id);
  };

  const openDemo = (demoId: string) => {
    const idx = DEMO_CONVERSATIONS.findIndex((d) => d.id === demoId);
    const demo = DEMO_CONVERSATIONS[idx];
    transitionAction(
      {
        index: String(Math.max(1, idx + 1)).padStart(2, "0"),
        title: "VERIFIED",
        subtitle: (demo?.title ?? "DEMO THREAD").toUpperCase(),
      },
      () => setActiveId(demoId),
    );
  };

  if (messages.length === 0) {
    return (
      <PulseHeroStage
        input={input}
        onInput={setInput}
        onSubmit={(q) => void submit(q)}
        onOpenDemo={openDemo}
      />
    );
  }

  return (
    <div
      key={activeId ?? "chat"}
      className="pulse-stage-enter mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col px-5 pb-40 pt-24 sm:px-8 sm:pt-28"
    >
      {/* Minimal editorial stage controls */}
      <div className="mb-10 flex items-center justify-between border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() =>
            transitionAction(
              { index: "01", title: "ZENOS", subtitle: "HYBRID RAG STAGE" },
              () => setActiveId(null),
            )
          }
          className="pulse-underline text-[9px] font-medium uppercase tracking-[0.3em] text-white/60 hover:text-white"
        >
          ← Kembali ke Stage
        </button>
        <div className="flex items-center gap-4">
          {active?.demo && (
            <span className="bg-white/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.22em] text-white/80">
              Verified Demo
            </span>
          )}
          <button
            type="button"
            onClick={onOpenThreads}
            className="pulse-underline text-[9px] font-medium uppercase tracking-[0.28em] text-white/60 hover:text-white"
          >
            Ganti Thread
          </button>
        </div>
      </div>

      {/* Editorial Swiss cinema Q&A flow — zero generic chat bubbles */}
      <div className="flex-1 space-y-14">
        {messages.map((m, idx) =>
          m.role === "user" ? (
            <div key={m.id} className="animate-fade-up">
              <div className="flex items-center gap-2.5">
                <span className="bg-white px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-black">
                  Query {String(Math.floor(idx / 2) + 1).padStart(2, "0")}
                </span>
                <span className="h-px flex-1 bg-white/15" />
              </div>
              <h2 className="mt-4 pulse-display-thin text-[clamp(32px,5.5vw,56px)] leading-[0.96] text-white">
                <GlitchText text={m.content} intro staggerMs={12} />
              </h2>
            </div>
          ) : (
            <div
              key={m.id}
              className="animate-fade-up border-l border-white/25 bg-black/55 py-2 pl-5 backdrop-blur-[2px] sm:pl-7"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="h-2 w-2 rotate-45 bg-white" />
                <span className="text-[9.5px] font-bold uppercase tracking-[0.4em] text-white">
                  ZENOS
                </span>
                {m.streaming && (
                  <span className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/55">
                    <Equalizer active bars={4} className="h-2.5 text-white" />
                    streaming
                  </span>
                )}
              </div>

              {m.streaming && m.content === "" ? (
                <Thinking />
              ) : (
                <>
                  {m.error ? (
                    <div className="flex items-start gap-2.5 border border-danger/50 bg-danger/10 px-4 py-3 text-[12.5px] text-danger">
                      <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
                      <span>{m.content}</span>
                    </div>
                  ) : (
                    <AnswerContent
                      text={m.content}
                      sources={m.sources}
                      onOpenSource={(s) => openFromCitation(m, s)}
                    />
                  )}

                  {!m.streaming && !m.error && (
                    <>
                      <VerificationStrip
                        message={m}
                        onInspectAll={() => openSources(m.sources ?? [])}
                      />
                      {m.sources && m.sources.length > 0 && (
                        <EvidenceList
                          sources={m.sources}
                          onOpen={(chunkId) => openSources(m.sources ?? [], chunkId)}
                        />
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          ),
        )}
        <div ref={bottomRef} />
      </div>

      {/* Floating frameless follow-up command bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/90 to-transparent pb-10 pt-10 lg:pb-14">
        <div className="mx-auto w-full max-w-2xl px-5 sm:px-8">
          <div className="flex items-end gap-3 border-b border-white/35 bg-black/75 pb-2 pt-1 backdrop-blur-md transition-colors focus-within:border-white">
            <span className="mb-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-white/70" />
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void submit(input);
                }
              }}
              rows={1}
              placeholder="Lanjutkan pertanyaan…"
              className="max-h-36 flex-1 resize-none bg-transparent py-1.5 text-[13.5px] tracking-[0.04em] text-white outline-none placeholder:uppercase placeholder:tracking-[0.26em] placeholder:text-white/30"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stop}
                className="pulse-btn mb-1 inline-flex h-8 items-center gap-2 border border-white/40 px-3 text-[9px] font-medium uppercase tracking-[0.26em] text-white"
              >
                <Icon name="stop" size={10} />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void submit(input)}
                disabled={!input.trim()}
                className="mb-1 inline-flex h-8 items-center gap-2 bg-white px-4 text-[9px] font-bold uppercase tracking-[0.28em] text-black transition-opacity hover:opacity-85 disabled:opacity-20"
              >
                Kirim
                <Icon name="arrow-right" size={12} />
              </button>
            )}
          </div>
        </div>
      </div>

      <SourceDrawer
        open={drawerOpen}
        sources={drawerSources}
        activeChunkId={drawerChunk}
        onSelect={setDrawerChunk}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
