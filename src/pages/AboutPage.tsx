import { useState } from "react";
import { METRICS, PIPELINE_STEPS, STACK, TEAM } from "@/data/content";
import { cn } from "@/lib/format";
import { PulseLine } from "@/components/PulseLine";
import { DiamondWord } from "@/components/PulseLockup";

const STATUS_LABEL = {
  pass: { cls: "bg-white text-black font-bold", text: "Tercapai" },
  partial: { cls: "border border-white/40 text-white", text: "Sebagian" },
  fail: { cls: "border border-white/20 text-white/50", text: "Target Terbuka" },
} as const;

/**
 * Chapter 05 — Theatrical Editorial Manifesto ("Proud").
 * Monumental Z ◇ E ◇ N ◇ O ◇ S sculpture over the rotating 3D icosahedron crystal,
 * interactive pipeline index, and stark Swiss benchmark typography.
 */
export function AboutPage() {
  const [openStep, setOpenStep] = useState<string>(PIPELINE_STEPS[0]?.key ?? "ingest");

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-32 pt-24 sm:px-10 sm:pt-28">
      {/* Theatrical Full-Breath Opening Manifesto */}
      <section className="animate-fade-up flex flex-col items-center py-10 text-center sm:py-16">
        <p className="text-[9px] uppercase tracking-[0.42em] text-[#686868]">
          05 ◇ Manifesto &amp; Arsitektur
        </p>

        {/* Echoes Make Me Pulse's "D ◇ R ◇ E ◇ A ◇ M" monumental sculpture */}
        <div className="mt-8">
          <DiamondWord words={["Z", "E", "N", "O", "S"]} size="xl" />
        </div>

        <h2 className="mt-9 max-w-2xl text-[12.5px] font-medium uppercase leading-[2] tracking-[0.28em] text-white/80 sm:text-[14px]">
          Bukan LLM yang menebak —{" "}
          <span className="inline-block bg-white px-3 py-0.5 font-bold text-black">
            jawaban yang bisa diverifikasi.
          </span>
        </h2>

        <p className="mt-6 max-w-xl text-[12.5px] leading-[1.95] text-white/60">
          Zenos menjawab <span className="text-white">hanya</span> dari korpus terindeks. Setiap
          kalimat deklaratif membawa sitasi{" "}
          <code className="bg-white/10 px-1.5 py-0.5 font-mono text-[10.5px] text-white">
            [Source: dokumen, Pg N]
          </code>{" "}
          yang divalidasi langsung terhadap metadata chunk. Bila bukti tidak ada, sistem menolak
          menjawab.
        </p>

        <PulseLine className="mt-10 max-w-md" />
      </section>

      {/* Interactive 5-Stage Pipeline Accordion (zero cards) */}
      <section className="mt-10 bg-black/50 backdrop-blur-[2px]">
        <div className="flex items-center justify-between border-b border-white/20 pb-3">
          <span className="flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[0.34em] text-white">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Alur Satu Permintaan
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#686868]">
            05 Stages
          </span>
        </div>

        <div>
          {PIPELINE_STEPS.map((step) => {
            const active = openStep === step.key;
            return (
              <div key={step.key} className="border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenStep(step.key)}
                  className="group flex w-full items-baseline gap-6 py-5 text-left transition-colors"
                >
                  <span
                    className={cn(
                      "pulse-display-thin text-[42px] leading-none transition-colors sm:text-[56px]",
                      active ? "text-white" : "text-white/25 group-hover:text-white/70",
                    )}
                  >
                    {step.index}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block pulse-display text-[26px] leading-none text-white sm:text-[32px]">
                      {step.title}
                    </span>
                    <span className="mt-2 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#686868]">
                      {step.summary}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rotate-45 transition-transform duration-300",
                      active ? "bg-white" : "border border-white/40 bg-transparent",
                    )}
                  />
                </button>
                {active && (
                  <p className="animate-fade-in pb-6 pl-[64px] pr-4 text-[12.5px] leading-[1.9] text-white/70 sm:pl-[80px]">
                    {step.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Stark Swiss Benchmark Readout */}
      <section className="mt-16 bg-black/50 backdrop-blur-[2px]">
        <div className="flex items-center justify-between border-b border-white/20 pb-3">
          <span className="flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[0.34em] text-white">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Evaluasi Terukur
          </span>
          <span className="text-[8.5px] uppercase tracking-[0.28em] text-[#686868]">
            Target vs Capaian
          </span>
        </div>

        <div className="divide-y divide-white/10">
          {METRICS.map((m) => {
            const st = STATUS_LABEL[m.status];
            return (
              <div
                key={m.metric}
                className="grid gap-3 py-5 sm:grid-cols-[1.2fr_0.7fr_0.9fr_auto] sm:items-center"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                    {m.metric}
                  </p>
                  <p className="mt-1 text-[11px] text-[#686868]">{m.note}</p>
                </div>
                <p className="font-mono text-[10.5px] text-white/45">Target: {m.target}</p>
                <p className="pulse-display text-[26px] leading-none text-white">{m.achieved}</p>
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 text-[8px] uppercase tracking-[0.22em] ${st.cls}`}
                  >
                    {st.text}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Minimalist Stack & Pulse Credits */}
      <section className="mt-16 grid gap-12 border-t border-white/15 pt-10 md:grid-cols-2">
        <div>
          <p className="mb-4 text-[9px] font-semibold uppercase tracking-[0.34em] text-white">
            Stack
          </p>
          <dl className="space-y-2.5">
            {STACK.map((s) => (
              <div
                key={s.label}
                className="flex items-baseline justify-between border-b border-white/10 pb-2"
              >
                <dt className="text-[9px] uppercase tracking-[0.24em] text-[#686868]">
                  {s.label}
                </dt>
                <dd className="font-mono text-[11px] text-white/85">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <p className="mb-4 text-[9px] font-semibold uppercase tracking-[0.34em] text-white">
              Credits
            </p>
            <ul className="space-y-3">
              {TEAM.map((t) => (
                <li
                  key={t.nim}
                  className="flex items-baseline justify-between border-b border-white/10 pb-2.5"
                >
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white">
                    {t.name}
                  </span>
                  <span className="font-mono text-[9.5px] text-[#686868]">{t.nim}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-6 text-[10px] uppercase leading-[1.9] tracking-[0.2em] text-[#686868]">
            Hybrid RAG · <b className="font-normal text-white">BGE-M3 + Qdrant</b> · Grounded
            Citations.
          </p>
        </div>
      </section>
    </div>
  );
}
