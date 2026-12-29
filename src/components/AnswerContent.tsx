import { Fragment, type ReactNode } from "react";
import type { Source } from "@/types";
import { docLabel, splitCitations } from "@/lib/citations";

function renderBold(value: string): ReactNode {
  const parts = value.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function AnswerContent({
  text,
  sources,
  onOpenSource,
}: {
  text: string;
  sources?: Source[];
  onOpenSource?: (source: Source) => void;
}) {
  const clean = text.replace(/\[Source:[^\]]*$/, "");
  const segments = splitCitations(clean);

  const findSource = (sourceName: string, page: number): Source | undefined =>
    sources?.find(
      (s) => s.source_name === sourceName && (s.page_number ?? 0) === page,
    ) ?? sources?.find((s) => s.source_name === sourceName);

  return (
    <div className="text-[13.5px] leading-[1.88] text-white/80 [overflow-wrap:anywhere]">
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          return (
            <span key={i} className="whitespace-pre-wrap">
              {renderBold(seg.value)}
            </span>
          );
        }
        const match = findSource(seg.source, seg.page);
        const base =
          "mx-1 inline-flex translate-y-[-1px] items-center gap-1.5 border px-2 py-[3px] align-baseline text-[8.5px] font-medium uppercase tracking-[0.18em] leading-none transition-all duration-200";
        if (match && onOpenSource) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onOpenSource(match)}
              title={`${seg.source} · halaman ${seg.page} — klik untuk lihat sumber`}
              className={`${base} border-white/45 bg-white/[0.05] text-white hover:border-white hover:bg-white hover:text-black`}
            >
              <span className="h-1 w-1 rotate-45 bg-current" />
              {docLabel(seg.source)}
              <span className="font-mono opacity-65">PG {seg.page}</span>
            </button>
          );
        }
        return (
          <span
            key={i}
            className={`${base} border-white/15 text-white/45`}
            title={seg.raw}
          >
            <span className="h-1 w-1 rotate-45 bg-current" />
            {docLabel(seg.source)}
            <span className="font-mono opacity-60">PG {seg.page}</span>
          </span>
        );
      })}
    </div>
  );
}
