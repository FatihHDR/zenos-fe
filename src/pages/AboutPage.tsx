import { METRICS, PIPELINE_STEPS, STACK, TEAM } from "@/data/content";
import { Icon } from "@/components/Icon";
import { PulseLine } from "@/components/PulseLine";
import { DiamondWord } from "@/components/PulseLockup";

const STATUS_STYLES = {
  pass: { chip: "border-white bg-white text-black font-semibold", label: "Tercapai" },
  partial: { chip: "border-white/40 text-white", label: "Sebagian" },
  fail: { chip: "border-white/15 text-white/45", label: "Belum" },
} as const;

export function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Editorial Pulse Manifesto Frame */}
      <section className="pulse-reticle animate-fade-up relative overflow-hidden border border-white/20 bg-black/75 p-7 backdrop-blur-md sm:p-11">
        <div className="u-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative">
          <span className="inline-flex items-center gap-2.5 border border-white/20 bg-black/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.3em] text-white/65">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            Grounding yang Bisa Dibuktikan
          </span>

          <div className="mt-7 flex justify-start">
            <DiamondWord words={["ZENOS", "VERIFIED", "RAG"]} className="justify-start" />
          </div>

          <h2 className="mt-6 max-w-2xl text-[15px] font-medium uppercase leading-[1.7] tracking-[0.22em] text-white/80 sm:text-[17px]">
            Bukan LLM yang menebak —{" "}
            <span className="bg-white px-2.5 py-0.5 font-bold text-black">
              jawaban yang bisa diverifikasi.
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-[12px] leading-[1.9] text-white/55">
            Zenos menjawab <span className="text-white">hanya</span> dari korpus yang diberikan.
            Setiap kalimat deklaratif membawa sitasi{" "}
            <code className="bg-white/10 px-1.5 py-0.5 font-mono text-[10.5px] text-white">
              [Source: dokumen, Pg N]
            </code>{" "}
            yang divalidasi terhadap metadata chunk yang benar-benar dikirim ke model. Bila
            buktinya tidak ada di konteks, sistem menolak menjawab.
          </p>

          <PulseLine className="mt-8" />
        </div>
      </section>

      {/* 5-Stage Pipeline */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          <h3 className="text-[9.5px] font-medium uppercase tracking-[0.32em] text-white/80">
            Alur Satu Permintaan
          </h3>
          <span className="ml-auto font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#686868]">
            05 TAHAP
          </span>
        </div>

        <div className="bg-black/65 backdrop-blur-md">
          {PIPELINE_STEPS.map((step) => (
            <div
              key={step.key}
              className="group grid grid-cols-[auto_1fr] gap-5 border-b border-white/10 px-4 py-5 transition-colors hover:bg-white/[0.03] sm:grid-cols-[88px_1fr] sm:gap-6 sm:px-5"
            >
              <span className="pulse-display-thin text-[40px] leading-none text-white/25 transition-colors duration-300 group-hover:text-white sm:text-[48px]">
                {step.index}
              </span>
              <div>
                <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <h4 className="pulse-display text-[22px] leading-none text-white">
                    {step.title}
                  </h4>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#686868]">
                    {step.summary}
                  </span>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-[1.85] text-white/55">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Target vs Capaian */}
      <section className="mt-12">
        <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          <h3 className="text-[9.5px] font-medium uppercase tracking-[0.32em] text-white/80">
            Target vs Capaian
          </h3>
          <span className="ml-auto text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
            terukur, bukan perkiraan
          </span>
        </div>

        <div className="mt-4 overflow-x-auto border border-white/15 bg-black/75 backdrop-blur-md">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/15 text-[8.5px] uppercase tracking-[0.24em] text-[#686868]">
                <th className="px-4 py-3 font-medium">Metrik</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Hasil</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m) => {
                const s = STATUS_STYLES[m.status];
                return (
                  <tr
                    key={m.metric}
                    className="border-b border-white/10 align-top transition-colors last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-white">
                        {m.metric}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-[#686868]">{m.note}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10.5px] text-white/55">
                      {m.target}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[10.5px] text-white/90">
                      {m.achieved}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex border px-2 py-0.5 text-[8.5px] uppercase tracking-[0.18em] ${s.chip}`}
                      >
                        {s.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stack & Credits */}
      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            <h3 className="text-[9.5px] font-medium uppercase tracking-[0.32em] text-white/80">
              Stack
            </h3>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-px border border-white/15 bg-white/10">
            {STACK.map((s) => (
              <div key={s.label} className="bg-black/80 px-3.5 py-3 backdrop-blur-md">
                <dt className="text-[8px] uppercase tracking-[0.22em] text-[#686868]">
                  {s.label}
                </dt>
                <dd className="mt-1.5 text-[11px] font-medium text-white/85">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
            <span className="h-1.5 w-1.5 rotate-45 bg-white" />
            <h3 className="text-[9.5px] font-medium uppercase tracking-[0.32em] text-white/80">
              Tim
            </h3>
          </div>
          <ul className="mt-4 border border-white/15 bg-black/75 backdrop-blur-md">
            {TEAM.map((t) => (
              <li
                key={t.nim}
                className="flex items-center justify-between border-b border-white/10 px-4 py-3 last:border-0"
              >
                <span className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/85">
                  <Icon name="about" size={12} className="text-white/40" />
                  {t.name}
                </span>
                <span className="font-mono text-[9.5px] text-[#686868]">{t.nim}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3.5 text-[10.5px] leading-[1.85] text-[#686868]">
            Final project — Hybrid RAG menggunakan <span className="text-white/80">BGE-M3</span>{" "}
            dan <span className="text-white/80">Qdrant</span> untuk tanya jawab dokumen berbahasa
            Indonesia dengan grounded citation.
          </p>
        </div>
      </section>
    </div>
  );
}
