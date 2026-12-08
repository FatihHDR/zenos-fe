import type {
  HealthResponse,
  InfoResponse,
  SearchResponse,
  StreamDelta,
  StreamDone,
} from "@/types";

const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function url(path: string): string {
  if (BASE) return `${BASE}${path}`;
  return `/api${path}`;
}

async function parseError(response: Response, label: string): Promise<never> {
  const text = await response.text();
  throw new Error(`${label} gagal (${response.status})${text ? `: ${text}` : ""}`);
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch(url("/health"));
  if (!response.ok) return parseError(response, "Health");
  return response.json();
}

export async function getInfo(): Promise<InfoResponse> {
  const response = await fetch(url("/info"));
  if (!response.ok) return parseError(response, "Info");
  return response.json();
}

export async function search(query: string, topK?: number): Promise<SearchResponse> {
  const response = await fetch(url("/search"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, top_k: topK ?? null }),
  });
  if (!response.ok) return parseError(response, "Search");
  return response.json();
}

export interface StreamHandlers {
  onDelta: (text: string) => void;
  onDone: (done: StreamDone) => void;
}

export async function streamAnswer(
  query: string,
  handlers: StreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(url("/answer/stream"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, top_k: null }),
    signal,
  });
  if (!response.ok) return parseError(response, "Stream");

  const reader = response.body?.getReader();
  if (!reader) throw new Error("Streaming tidak didukung di browser ini.");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const event of events) {
      const dataLine = event.split("\n").find((line) => line.startsWith("data: "));
      if (!dataLine) continue;
      const payload = dataLine.slice("data: ".length).trim();
      if (!payload) continue;

      let parsed: StreamDelta | StreamDone;
      try {
        parsed = JSON.parse(payload);
      } catch {
        continue;
      }

      if (parsed.type === "delta") {
        handlers.onDelta(parsed.text);
      } else if (parsed.type === "done") {
        handlers.onDone(parsed);
      }
    }
  }
}
