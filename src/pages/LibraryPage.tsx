import { useState } from "react";
import { CORPUS_DOCS, CORPUS_TOTALS } from "@/data/content";
import { cn, formatNumber } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { navigate } from "@/lib/router";
import { GlitchText } from "@/components/GlitchText";
import { Icon } from "@/components/Icon";

const WATERMARKS: Record<string, string> = {
  legal_uu_pdp_2022: "UU PDP",
  os_virtual_memory: "MEMORY",
  os_paging_overview: "PAGING",
};

const QUERY_SEEDS: Record<string, string> = {
  legal_uu_pdp_2022: "asas pelindungan data pribadi",
  os_virtual_memory: "translation lookaside buffer",
  os_paging_overview: "paging address translation",
};

/**
 * Chapter 03 — Full-Screen Interactive Typographic Exhibition ("Dream Big").
 * Replaces generic 3-card grids with a kinetic monumental index + giant ghosted watermark.
 */
export function LibraryPage() {
  const { triggerRipple } = usePulse();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const doc = CORPUS_DOCS[selectedIndex] ?? CORPUS_DOCS[0];

  const selectDoc = (idx: number) => {
    if (idx !== selectedIndex) {
      setSelectedIndex(idx);
      triggerRipple();
    }
  };

  const exploreDoc = () => {
    triggerRipple();
    const seed = QUERY_SEEDS[doc.id] ?? doc.title;
    navigate(`/search?q=${encodeURIComponent(seed)}`);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden px-5 pb-28 pt-24 sm:px-10 sm:pt-28">
      {/* Giant edge-to-edge outlined ghost watermark reacting to active document */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span
          key={doc.id}
          className="animate-fade-in pulse-display-thin pulse-outline-text whitespace-nowrap text-[clamp(120px,24vw,340px)] leading-none opacity-35"
        >
          <GlitchText
            text={WATERMARKS[doc.id] ?? "CORPUS"}
            intro
            ambient
            triggerKey={doc.id}
            staggerMs={40}
          />
        </span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Top whisper telemetry bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
          <p className="flex items-center gap-3 text-[9px] uppercase tracking-[0.38em] text-[#686868]">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            03 ◇ Indexed Corpus Exhibition
          </p>
          <div className="flex items-center gap-6 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/60">
            <span>
              <b className="text-white">{String(CORPUS_TOTALS.docs).padStart(2, "0")}</b> Docs
            </span>
            <span>
              <b className="text-white">{formatNumber(CORPUS_TOTALS.pages)}</b> Pages
            </span>
            <span>
              <b className="text-white">{formatNumber(CORPUS_TOTALS.chunks)}</b> Chunks
            </span>
            <span>
              <b className="text-white">{(CORPUS_TOTALS.tokens / 1000).toFixed(0)}K</b> Tokens
            </span>
          </div>
        </div>

        {/* Interactive Split Stage: Monumental Index (Left) + Frameless Spec Monolith (Right) */}
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          {/* Monumental Interactive Index */}
          <div className="divide-y divide-white/15 border-y border-white/15">
            {CORPUS_DOCS.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => selectDoc(idx)}
                  onClick={() => selectDoc(idx)}
                  className={cn(
                    "group flex w-full items-baseline gap-5 py-6 text-left transition-all duration-300",
                    active ? "pl-3 opacity-100" : "opacity-45 hover:pl-2 hover:opacity-85",
                  )}
                >
                  <span
                    className={cn(
                      "pulse-display-thin text-[40px] leading-none transition-colors sm:text-[56px]",
                      active ? "text-white" : "text-white/40",
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block pulse-display text-[clamp(28px,4.2vw,52px)] leading-[0.95] text-white">
                      {item.title}
                    </span>
                    <span className="mt-2 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.22em] text-[#686868]">
                      <span>{item.kind}</span>
                      <span>◇</span>
                      <span>{item.language}</span>
                      <span>◇</span>
                      <span>{formatNumber(item.chunks)} chunks</span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rotate-45 transition-all duration-300",
                      active ? "scale-100 bg-white" : "scale-0 bg-white/40",
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Document Frameless Spec Readout */}
          <div
            key={doc.id}
            className="animate-fade-up border-l border-white/25 bg-black/55 py-2 pl-6 backdrop-blur-[2px] sm:pl-8"
          >
            <div className="flex items-center gap-3">
              <span className="bg-white px-2.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.26em] text-black">
                {doc.language}
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#686868]">
                {doc.name}
              </span>
            </div>

            <p className="mt-5 text-[13px] leading-[1.9] text-white/80">{doc.description}</p>

            {/* Monumental metrics */}
            <div className="mt-7 grid grid-cols-3 gap-4 border-y border-white/15 py-5">
              <div>
                <p className="pulse-display-thin text-[42px] leading-none text-white">
                  {formatNumber(doc.pages)}
                </p>
                <p className="mt-2 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                  Halaman
                </p>
              </div>
              <div>
                <p className="pulse-display-thin text-[42px] leading-none text-white">
                  {formatNumber(doc.chunks)}
                </p>
                <p className="mt-2 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                  Chunk
                </p>
              </div>
              <div>
                <p className="pulse-display-thin text-[42px] leading-none text-white">
                  {(doc.tokens / 1000).toFixed(1)}K
                </p>
                <p className="mt-2 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                  Token
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {doc.tags.map((t) => (
                <span
                  key={t}
                  className="text-[8.5px] uppercase tracking-[0.26em] text-white/50"
                >
                  ◇ {t.trim()}
                </span>
              ))}
            </div>

            <p className="mt-4 text-[9px] uppercase tracking-[0.18em] text-[#686868]">
              {doc.license}
            </p>

            <div className="mt-7 flex items-center gap-5">
              <button
                type="button"
                onClick={exploreDoc}
                className="pulse-btn inline-flex items-center gap-3 border border-white/40 px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-white"
              >
                Eksplorasi Chunk
                <Icon name="arrow-right" size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
