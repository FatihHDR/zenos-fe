import { useEffect, useMemo, useState } from "react";
import type { SearchHit } from "@/types";
import { search } from "@/lib/api";
import { docKind, docLabel } from "@/lib/citations";
import { cn, formatScore } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { EXAMPLE_QUESTIONS } from "@/data/content";
import { Equalizer } from "@/components/Equalizer";
import { Icon } from "@/components/Icon";
import { ScoreBar } from "@/components/ScoreBar";

function ResultRow({
  hit,
  rank,
  maxScore,
  maxOrig,
}: {
  hit: SearchHit;
  rank: number;
  maxScore: number;
  maxOrig: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hit.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <article className="group animate-fade-up border-b border-white/15 bg-black/45 px-2 py-7 backdrop-blur-[2px] transition-colors hover:bg-black/75 sm:px-4">
      <div className="flex items-start gap-6 sm:gap-8">
        <span className="pulse-display-thin text-[54px] leading-[0.82] text-white/25 transition-colors duration-300 group-hover:text-white sm:text-[72px]">
          {String(rank).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-white">
              <Icon
                name={docKind(hit.source_name) === "pdf" ? "file" : "library"}
                size={12}
                className="text-white/50"
              />
              {docLabel(hit.source_name)}
            </span>
            <span className="bg-white px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-black">
              PG {hit.page_number ?? 1}
            </span>
            <span className="font-mono text-[9px] text-[#686868]">{hit.chunk_id}</span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                <span>Rerank</span>
                <span className="font-mono text-white/85">{formatScore(hit.score)}</span>
              </div>
              <ScoreBar value={hit.score} max={maxScore} />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
                <span>RRF Asal</span>
                <span className="font-mono text-white/55">{formatScore(hit.original_score)}</span>
              </div>
              <ScoreBar value={hit.original_score ?? 0} max={maxOrig} tone="muted" />
            </div>
          </div>

          <p
            className={cn(
              "mt-4 whitespace-pre-wrap text-[13px] leading-[1.85] text-white/75",
              !expanded && "line-clamp-3",
            )}
          >
            {hit.text}
          </p>

          <div className="mt-4 flex items-center gap-6">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="pulse-underline text-[9px] font-medium uppercase tracking-[0.28em] text-white/80 hover:text-white"
            >
              {expanded ? "Ringkas" : "Baca Penuh"}
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.26em] text-[#686868] transition-colors hover:text-white"
            >
              <Icon name={copied ? "check" : "copy"} size={11} />
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ExplorePage({ initialQuery = "" }: { initialQuery?: string }) {
  const { setBusy, triggerRipple } = usePulse();
  const [query, setQuery] = useState(initialQuery);
  const [topK, setTopK] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchHit[] | null>(null);
  const [searchedQuery, setSearchedQuery] = useState("");

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setBusy(loading);
    return () => setBusy(false);
  }, [loading, setBusy]);

  const maxScore = useMemo(
    () => Math.max(...(results ?? []).map((r) => r.score), 0),
    [results],
  );
  const maxOrig = useMemo(
    () => Math.max(...(results ?? []).map((r) => r.original_score ?? 0), 0),
    [results],
  );

  const run = async (q: string) => {
    const value = q.trim();
    if (!value || loading) return;
    triggerRipple();
    setLoading(true);
    setError(null);
    setSearchedQuery(value);
    try {
      const res = await search(value, topK);
      setResults(res.results);
    } catch (err) {
      setError((err as Error).message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const idle = !loading && results === null;

  return (
    <div
      className={cn(
        "mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-5 pb-28 pt-24 sm:px-10 sm:pt-28",
        idle && "justify-center",
      )}
    >
      <div className="animate-fade-up">
        <p className="flex items-center gap-3 text-[9px] uppercase tracking-[0.38em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          02 ◇ Hybrid Retrieval · 25 Candidates → Top-{String(topK).padStart(2, "0")}
        </p>

        {/* Giant borderless typographic search command */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(query);
          }}
          className="mt-6 border-b border-white/35 pb-4 transition-colors focus-within:border-white"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="KETIK KATA KUNCI…"
            className="w-full bg-transparent pulse-display-thin text-[clamp(38px,7.5vw,84px)] leading-[0.95] text-white outline-none placeholder:text-white/20"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#686868]">
                Top-K Depth
              </span>
              <div className="flex items-center gap-1 border border-white/20 bg-black/60">
                <button
                  type="button"
                  onClick={() => setTopK((k) => Math.max(1, k - 1))}
                  className="grid h-8 w-8 place-items-center text-white/65 transition-colors hover:bg-white hover:text-black"
                  aria-label="Kurangi"
                >
                  –
                </button>
                <span className="w-9 text-center font-mono text-[12px] text-white">
                  {String(topK).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => setTopK((k) => Math.min(20, k + 1))}
                  className="grid h-8 w-8 place-items-center text-white/65 transition-colors hover:bg-white hover:text-black"
                  aria-label="Tambah"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!query.trim() || loading}
              className="inline-flex items-center gap-3 bg-white px-6 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.32em] text-black transition-opacity hover:opacity-85 disabled:opacity-20"
            >
              Execute Search
              <Icon name="arrow-right" size={13} />
            </button>
          </div>
        </form>

        {/* Whisper example triggers when idle */}
        {idle && (
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <span className="text-[8.5px] uppercase tracking-[0.32em] text-[#686868]">
              Presets ◇
            </span>
            {EXAMPLE_QUESTIONS.slice(0, 4).map((q, i) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  setQuery(q.query);
                  void run(q.query);
                }}
                className="pulse-underline group flex items-baseline gap-2 py-0.5 text-[9.5px] uppercase tracking-[0.24em] text-white/55 hover:text-white"
              >
                <span className="font-mono text-[8px] text-white/25 group-hover:text-white/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{q.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-3 border-l-2 border-danger bg-black/70 px-4 py-3 text-[12.5px] text-danger backdrop-blur-sm">
          <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="mt-10 flex items-center gap-4">
          <Equalizer active bars={6} className="text-white" />
          <span className="text-[9.5px] uppercase tracking-[0.32em] text-white/70">
            Menjalankan dense + sparse RRF &amp; cross-encoder reranking…
          </span>
        </div>
      )}

      {!loading && results !== null && (
        <div className="mt-10">
          <div className="flex items-center justify-between border-b border-white/20 pb-3">
            <p className="text-[9.5px] uppercase tracking-[0.28em] text-[#686868]">
              <span className="bg-white px-2 py-0.5 font-mono font-bold text-black">
                {String(results.length).padStart(2, "0")}
              </span>
              <span className="ml-3 text-white/80">“{searchedQuery}”</span>
            </p>
            <button
              type="button"
              onClick={() => setResults(null)}
              className="pulse-underline text-[8.5px] uppercase tracking-[0.28em] text-white/55 hover:text-white"
            >
              Reset
            </button>
          </div>

          {results.length === 0 ? (
            <p className="py-14 text-center text-[10px] uppercase tracking-[0.3em] text-[#686868]">
              Tidak ada chunk yang cocok untuk kueri ini.
            </p>
          ) : (
            <div>
              {results.map((hit, i) => (
                <ResultRow
                  key={hit.chunk_id}
                  hit={hit}
                  rank={i + 1}
                  maxScore={maxScore}
                  maxOrig={maxOrig}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
