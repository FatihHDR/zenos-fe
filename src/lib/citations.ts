export type DocKind = "markdown" | "pdf" | "other";

const LABELS: Record<string, string> = {
  "legal_uu_pdp_2022.md": "UU PDP",
  "legal_uu_pdp_2022": "UU PDP",
  "os_virtual_memory.md": "Virtual Memory",
  "os_virtual_memory": "Virtual Memory",
  "os_paging_overview.pdf": "Paging Overview",
  "os_paging_overview": "Paging Overview",
};

export function docKind(sourceName?: string | null): DocKind {
  if (!sourceName) return "other";
  if (/\.pdf$/i.test(sourceName)) return "pdf";
  return "markdown";
}

export function docLabel(sourceName?: string | null): string {
  if (!sourceName) return "Sumber";
  const key = sourceName.toLowerCase();
  if (LABELS[key]) return LABELS[key];
  const base = sourceName.replace(/\.(md|markdown|pdf|txt)$/i, "");
  return base.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface TextSegment {
  type: "text";
  value: string;
}

export interface CitationSegment {
  type: "citation";
  source: string;
  page: number;
  raw: string;
}

export type AnswerSegment = TextSegment | CitationSegment;

const CITATION_PATTERN = /\[Source:\s*(.+?),\s*Pg\s*(\d+)\]/gi;

export function splitCitations(text: string): AnswerSegment[] {
  const segments: AnswerSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(CITATION_PATTERN)) {
    const raw = match[0];
    const source = match[1].trim();
    const page = Number.parseInt(match[2], 10);
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, index) });
    }
    segments.push({ type: "citation", source, page, raw });
    lastIndex = index + raw.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}
