import { useEffect, useRef, useState } from "react";
import type { ChatMessage, Source } from "@/types";
import { streamAnswer } from "@/lib/api";
import { useChat } from "@/lib/chatStore";
import { usePulse } from "@/lib/pulseContext";
import { uid } from "@/lib/format";
import { EXAMPLE_QUESTIONS } from "@/data/content";
import { DEMO_CONVERSATIONS } from "@/data/demoChats";
import { AnswerContent } from "@/components/AnswerContent";
import { Equalizer } from "@/components/Equalizer";
import { Icon } from "@/components/Icon";
import { PulseLine } from "@/components/PulseLine";
import { DiamondWord, PulseLockup } from "@/components/PulseLockup";
import { SourceDrawer } from "@/components/SourceDrawer";

function Thinking() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-3.5 py-2">
      <Equalizer active bars={5} className="text-white" />
      <span className="text-[9.5px] uppercase tracking-[0.26em] text-white/60">
        Menelusuri korpus &amp; memeringkat bukti
        <span className="ml-2 font-mono text-white/35">· {seconds}s</span>
      </span>
    </div>
  );
}

function SourceCardRow({
  sources,
  onOpen,
}: {
  sources: Source[];
  onOpen: (chunkId: string) => void;
}) {
  if (sources.length === 0) return null;
  return (
    <div className="mt-5 border-t border-white/10 pt-2">
      <p className="mb-2 flex items-center gap-2 text-[8.5px] uppercase tracking-[0.3em] text-[#686868]">
        <span className="h-1 w-1 rotate-45 bg-white/50" />
        Bukti Konteks ({String(sources.length).padStart(2, "0")})
      </p>
      <div className="border-t border-white/10">
        {sources.slice(0, 5).map((s, i) => (
          <button
            key={s.chunk_id}
            type="button"
            onClick={() => onOpen(s.chunk_id)}
            className="group flex w-full items-start gap-4 border-b border-white/10 px-2 py-3 text-left transition-colors duration-200 hover:bg-white"
          >
            <span className="pulse-display text-[24px] leading-none text-white/25 transition-colors group-hover:text-black/45">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2.5">
                <span className="truncate text-[10px] font-medium uppercase tracking-[0.18em] text-white/80 transition-colors group-hover:text-black">
                  {s.source_name?.replace(/\.(md|markdown|pdf|txt)$/i, "")}
                </span>
                <span className="shrink-0 font-mono text-[9px] text-white/40 transition-colors group-hover:text-black/60">
                  PG {s.page_number ?? 1}
                </span>
              </span>
              <span className="mt-1 line-clamp-1 block text-[11px] text-white/45 transition-colors group-hover:text-black/65">
                {s.text}
              </span>
            </span>
            <Icon
              name="arrow-right"
              size={13}
              className="mt-1 shrink-0 text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-black"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function AssistantMeta({
  message,
  onInspectAll,
}: {
  message: ChatMessage;
  onInspectAll?: () => void;
}) {
  const status = message.refused
    ? { tone: "border-white/25 text-white/70", icon: "shield" as const, text: "Menolak Menjawab" }
    : message.grounded
      ? { tone: "border-white bg-white text-black font-semibold", icon: "check" as const, text: "Terverifikasi" }
      : { tone: "border-white/25 text-white/65", icon: "alert" as const, text: "Grounding Lemah" };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[8.5px] uppercase tracking-[0.22em] ${status.tone}`}
      >
        <Icon name={status.icon} size={10} />
        {status.text}
      </span>
      {typeof message.ttftMs === "number" && (
        <span className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-mono text-[9px] text-white/60">
          <Icon name="clock" size={10} />
          TTFT{" "}
          {message.ttftMs < 1000
            ? `${Math.round(message.ttftMs)} ms`
            : `${(message.ttftMs / 1000).toFixed(1)} s`}
        </span>
      )}
      {message.citations && message.citations.length > 0 && (
        <span className="inline-flex items-center gap-1.5 border border-white/15 px-2.5 py-1 font-mono text-[9px] text-white/60">
          <Icon name="quote" size={10} />
          {message.citations.length} sitasi
        </span>
      )}
      {onInspectAll && message.sources && message.sources.length > 0 && (
        <button
          type="button"
          onClick={onInspectAll}
          className="u-link ml-auto text-[8.5px] uppercase tracking-[0.24em] text-white/60 hover:text-white"
        >
          Buka Inspector →
        </button>
      )}
    </div>
  );
}

/**
 * Make Me Pulse's signature "CLICK & HOLD" tactile interaction:
 * holding charges the 3D diamond reticle + bottom edge progress bar and launches a demo showcase.
 */
function HoldPulseTrigger({ onTrigger }: { onTrigger: () => void }) {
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
    if (!firedRef.current) {
      setReady(false);
    }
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
      className="group relative inline-flex select-none items-center justify-center py-2 text-[11px] font-medium uppercase tracking-[0.34em] text-white"
    >
      {ready ? (
        <span className="bg-white px-4 py-1 text-black">READY</span>
      ) : holding ? (
        <span className="bg-white px-4 py-1 text-black">HOLD</span>
      ) : (
        <span className="pulse-underline text-white/85 group-hover:text-white">
          CLICK &amp; HOLD · DEMO
        </span>
      )}
    </button>
  );
}

function EmptyState({
  onPick,
  onOpenDemo,
}: {
  onPick: (q: string) => void;
  onOpenDemo: (id: string) => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-1 pb-12 pt-8 sm:pt-14">
      {/* Centered Make Me Pulse sculptural lockup */}
      <div className="animate-fade-up flex flex-col items-center text-center">
        <PulseLockup size="hero" />

        <div className="mt-8">
          <DiamondWord words={["TANYA", "VERIFIKASI", "SITASI"]} />
        </div>

        <p className="mt-5 max-w-lg text-[12px] leading-[1.9] tracking-[0.02em] text-white/60">
          Hybrid RAG atas <span className="text-white">223 chunk</span> UU Pelindungan Data
          Pribadi &amp; sistem operasi. Setiap kalimat membawa bukti terverifikasi —{" "}
          <span className="bg-white px-1.5 py-0.5 font-medium text-black">nol halusinasi.</span>
        </p>

        {/* Signature Pulse "CLICK & HOLD" trigger */}
        <div className="mt-7 flex flex-col items-center gap-2">
          <HoldPulseTrigger onTrigger={() => onOpenDemo(DEMO_CONVERSATIONS[0].id)} />
          <span className="text-[8.5px] uppercase tracking-[0.3em] text-[#686868]">
            Tahan untuk membuka pratinjau terverifikasi
          </span>
        </div>
      </div>

      <PulseLine className="mt-9 max-w-xl" />

      {/* Verified Demo Quick-Launchers (instant offline preview) */}
      <div className="mt-7 w-full">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.32em] text-[#686868]">
            <span className="h-1.5 w-1.5 rotate-45 bg-white/65" />
            Pratinjau Demo Terverifikasi
          </p>
          <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/30">
            04 THREAD
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DEMO_CONVERSATIONS.map((demo, idx) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => onOpenDemo(demo.id)}
              className="pulse-btn group flex flex-col items-start border border-white/15 bg-black/55 px-3 py-3 text-left backdrop-blur-sm"
            >
              <span className="pulse-display text-[18px] leading-none text-white/35 transition-colors group-hover:text-black/50">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="mt-2 line-clamp-2 text-[10px] font-medium uppercase leading-snug tracking-[0.12em]">
                {demo.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Query Starters */}
      <div className="mt-9 w-full">
        <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.32em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white/65" />
          Ajukan Pertanyaan Langsung
        </p>
        <div className="mt-3 border-t border-white/10 bg-black/45 backdrop-blur-[2px]">
          {EXAMPLE_QUESTIONS.map((q, i) => (
            <button
              key={q.label}
              type="button"
              onClick={() => onPick(q.query)}
              className="group flex w-full items-center justify-between gap-4 border-b border-white/10 px-3.5 py-3 text-left transition-colors duration-200 hover:bg-white"
            >
              <span className="flex items-baseline gap-4">
                <span className="pulse-display text-[20px] leading-none text-white/30 transition-colors group-hover:text-black/45">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[11.5px] tracking-[0.04em] text-white/75 transition-colors group-hover:text-black">
                  {q.label}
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

      {/* Monumental Pulse Architectural Stats */}
      <div className="mt-10 grid w-full grid-cols-3 divide-x divide-white/10 border-y border-white/10 bg-black/50 backdrop-blur-[2px]">
        {[
          { n: "223", l: "Chunk Terindeks" },
          { n: "25 → 5", l: "Kandidat → Bukti" },
          { n: "100%", l: "Presisi Sitasi" },
        ].map((s) => (
          <div key={s.l} className="px-4 py-5 text-center">
            <p className="pulse-display-thin text-[clamp(30px,5vw,48px)] leading-none text-white">
              {s.n}
            </p>
            <p className="mt-2.5 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
              {s.l}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AskPage() {
  const { active, activeId, newChat, setActiveId, setMessages } = useChat();
  const { setBusy, setHeroMode, triggerRipple } = usePulse();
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
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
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
    setActiveId(demoId);
    triggerRipple();
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 sm:px-6">
      <div className="flex-1">
        {messages.length === 0 ? (
          <EmptyState onPick={(q) => void submit(q)} onOpenDemo={openDemo} />
        ) : (
          <div className="space-y-8 py-8">
            {messages.map((m, idx) =>
              m.role === "user" ? (
                <div key={m.id} className="animate-fade-up flex flex-col items-end">
                  <span className="mb-1.5 font-mono text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                    Query ◇ {String(Math.floor(idx / 2) + 1).padStart(2, "0")}
                  </span>
                  <div className="max-w-[85%] bg-white px-4 py-3 text-[13px] font-medium leading-relaxed text-black">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div
                  key={m.id}
                  className="pulse-reticle animate-fade-up border border-white/[0.1] bg-black/75 p-5 backdrop-blur-md sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div className="flex items-center gap-3">
                      <span className="h-2 w-2 rotate-45 bg-white" />
                      <span className="text-[9.5px] font-bold uppercase tracking-[0.38em] text-white">
                        ZENOS
                      </span>
                      {m.streaming && (
                        <span className="inline-flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/50">
                          <Equalizer active bars={4} className="h-2.5 text-white" />
                          streaming
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#686868]">
                      GROUNDED RAG
                    </span>
                  </div>

                  <div className="mt-4">
                    {m.streaming && m.content === "" ? (
                      <Thinking />
                    ) : (
                      <>
                        {m.error ? (
                          <div className="flex items-start gap-2.5 border border-danger/45 bg-danger/5 px-3.5 py-3 text-[12.5px] text-danger">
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
                            <AssistantMeta
                              message={m}
                              onInspectAll={() => openSources(m.sources ?? [])}
                            />
                            {m.sources && m.sources.length > 0 && (
                              <SourceCardRow
                                sources={m.sources}
                                onOpen={(chunkId) => openSources(m.sources ?? [], chunkId)}
                              />
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ),
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Floating Pulse Command Composer */}
      <div className="sticky bottom-0 -mx-4 mt-2 bg-gradient-to-t from-black via-black/95 to-transparent px-4 pb-5 pt-6 sm:-mx-6 sm:px-6">
        <div className="pulse-reticle border border-white/25 bg-black/85 backdrop-blur-xl transition-colors focus-within:border-white">
          <div className="flex items-end gap-2">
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
              placeholder="Tanyakan apa saja tentang korpus…"
              className="max-h-40 flex-1 resize-none bg-transparent px-4 py-3.5 text-[13px] text-white outline-none placeholder:text-white/30"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stop}
                className="pulse-btn m-1.5 inline-flex h-9 items-center gap-2 border border-white/35 px-3.5 text-[9px] font-medium uppercase tracking-[0.26em] text-white"
              >
                <Icon name="stop" size={11} />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void submit(input)}
                disabled={!input.trim()}
                className="m-1.5 inline-flex h-9 items-center gap-2 bg-white px-4 text-[9.5px] font-bold uppercase tracking-[0.26em] text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-25"
              >
                Kirim
                <Icon name="arrow-right" size={13} />
              </button>
            )}
          </div>
        </div>
        <p className="mt-2.5 flex items-center justify-center gap-2 text-center text-[8px] uppercase tracking-[0.24em] text-[#686868]">
          <span className="h-1 w-1 rotate-45 bg-white/40" />
          Jawaban dibatasi pada konteks terverifikasi · Enter kirim · Shift+Enter baris baru
        </p>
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
