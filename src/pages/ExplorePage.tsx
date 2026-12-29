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

function ResultCard({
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
    <article className="group animate-fade-up border-b border-white/10 px-4 py-6 transition-colors hover:bg-white/[0.03] sm:px-5">
      <div className="flex items-start gap-5">
        <span className="pulse-display-thin text-[42px] leading-none text-white/25 transition-colors duration-300 group-hover:text-white">
          {String(rank).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
              <Icon
                name={docKind(hit.source_name) === "pdf" ? "file" : "library"}
                size={12}
                className="text-white/50"
              />
              {docLabel(hit.source_name)}
            </span>
            <span className="bg-white px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-black">
              PG {hit.page_number ?? 1}
            </span>
            <span className="font-mono text-[9px] text-[#686868]">{hit.chunk_id}</span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
                <span>Rerank</span>
                <span className="font-mono text-white/80">{formatScore(hit.score)}</span>
              </div>
              <ScoreBar value={hit.score} max={maxScore} />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
                <span>RRF Asal</span>
                <span className="font-mono text-white/55">{formatScore(hit.original_score)}</span>
              </div>
              <ScoreBar value={hit.original_score ?? 0} max={maxOrig} tone="muted" />
            </div>
          </div>

          <p
            className={cn(
              "mt-4 whitespace-pre-wrap text-[12.5px] leading-[1.85] text-white/70",
              !expanded && "line-clamp-3",
            )}
          >
            {hit.text}
          </p>

          <div className="mt-4 flex items-center gap-6">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="pulse-underline text-[9px] font-medium uppercase tracking-[0.24em] text-white/75 hover:text-white"
            >
              {expanded ? "Sembunyikan" : "Tampilkan Penuh"}
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.24em] text-[#686868] transition-colors hover:text-white"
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

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="animate-fade-up">
        <p className="flex items-center gap-2.5 text-[9px] uppercase tracking-[0.34em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          Eksplorasi Retrieval
        </p>
        <h2 className="mt-4 pulse-display-thin text-[clamp(44px,8vw,82px)] leading-[0.9] text-white">
          Telusuri <span className="pulse-outline-text">25 Kandidat</span>
        </h2>
        <p className="mt-4 max-w-xl text-[12px] leading-[1.9] text-white/55">
          Inspeksi langsung chunk yang lolos hybrid search (dense + sparse RRF) dan bagaimana
          cross-encoder reranker menyusun ulang peringkatnya.
        </p>
      </div>

      {/* Pulse reticle search command bar */}
      <div className="pulse-reticle mt-8 border border-white/20 bg-black/75 p-3 backdrop-blur-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-3 border-b border-white/15 px-2 py-1 sm:border-0 sm:py-0">
            <Icon name="search" size={16} className="text-white/45" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void run(query);
              }}
              placeholder="Kata kunci atau pertanyaan teknis…"
              className="w-full bg-transparent py-2 text-[14px] text-white outline-none placeholder:text-white/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center border border-white/15 bg-black/60">
              <span className="px-2.5 text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
                Top
              </span>
              <button
                type="button"
                onClick={() => setTopK((k) => Math.max(1, k - 1))}
                className="grid h-9 w-8 place-items-center text-white/60 transition-colors hover:bg-white hover:text-black"
                aria-label="Kurangi"
              >
                –
              </button>
              <span className="w-8 text-center font-mono text-[12.5px] text-white">{topK}</span>
              <button
                type="button"
                onClick={() => setTopK((k) => Math.min(20, k + 1))}
                className="grid h-9 w-8 place-items-center text-white/60 transition-colors hover:bg-white hover:text-black"
                aria-label="Tambah"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() => void run(query)}
              disabled={!query.trim() || loading}
              className="inline-flex h-9 items-center gap-2 bg-white px-5 text-[9.5px] font-bold uppercase tracking-[0.26em] text-black transition-opacity hover:opacity-90 disabled:opacity-25"
            >
              Cari
              <Icon name="arrow-right" size={13} />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 border border-danger/45 bg-danger/5 px-4 py-3 text-[12.5px] text-danger">
          <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6">
        {loading && (
          <div className="border border-white/10 bg-black/70 p-6 backdrop-blur-md">
            <div className="flex items-center gap-3 text-[9.5px] uppercase tracking-[0.26em] text-white/65">
              <Equalizer active bars={5} className="text-white" />
              Menjalankan hybrid search + cross-encoder reranking…
            </div>
            <div className="mt-4 space-y-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse border-b border-white/10 bg-white/[0.03]"
                  style={{ animationDelay: `${i * 140}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        {!loading && results === null && (
          <div className="pulse-reticle border border-white/15 bg-black/65 px-6 py-14 text-center backdrop-blur-md">
            <span className="mx-auto grid h-12 w-12 place-items-center border border-white/20">
              <Icon name="search" size={18} className="text-white/55" />
            </span>
            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] text-white/80">
              Belum Ada Pencarian
            </p>
            <p className="mt-2 text-[11.5px] text-[#686868]">
              Pilih contoh di bawah untuk langsung memeriksa skor RRF dan reranker.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {EXAMPLE_QUESTIONS.slice(0, 4).map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    setQuery(q.query);
                    void run(q.query);
                  }}
                  className="pulse-btn border border-white/20 px-3.5 py-2 text-[9px] font-medium uppercase tracking-[0.2em] text-white/70"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {!loading && results !== null && (
          <div className="border border-white/10 bg-black/75 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
              <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#686868]">
                <span className="bg-white px-1.5 py-0.5 font-mono font-semibold text-black">
                  {String(results.length).padStart(2, "0")}
                </span>{" "}
                <span className="ml-2 text-white/75">“{searchedQuery}”</span>
              </p>
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
                TOP-{topK}
              </span>
            </div>
            {results.length === 0 ? (
              <div className="px-6 py-12 text-center text-[10px] uppercase tracking-[0.26em] text-[#686868]">
                Tidak ada chunk yang cocok. Coba kata kunci lain.
              </div>
            ) : (
              <div>
                {results.map((hit, i) => (
                  <ResultCard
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
    </div>
  );
}
