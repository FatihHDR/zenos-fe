import { CORPUS_DOCS, CORPUS_TOTALS, type CorpusDoc } from "@/data/content";
import { formatNumber } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { navigate } from "@/lib/router";
import { Icon, type IconName } from "@/components/Icon";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 py-2.5">
      <p className="pulse-display text-[24px] leading-none text-white">{value}</p>
      <p className="mt-1.5 text-[8px] uppercase tracking-[0.22em] text-[#686868]">{label}</p>
    </div>
  );
}

function DocCard({ doc, index }: { doc: CorpusDoc; index: number }) {
  const { triggerRipple } = usePulse();
  const icon: IconName = doc.kind === "pdf" ? "file" : "library";

  const exploreDoc = () => {
    triggerRipple();
    const seed =
      doc.id === "legal_uu_pdp_2022"
        ? "asas pelindungan data pribadi"
        : doc.id === "os_virtual_memory"
          ? "translation lookaside buffer"
          : "paging address translation";
    navigate(`/search?q=${encodeURIComponent(seed)}`);
  };

  return (
    <article className="pulse-reticle group flex flex-col bg-black/75 p-6 backdrop-blur-md transition-colors duration-300 hover:bg-black/90">
      <div className="flex items-start justify-between gap-3">
        <span className="pulse-display-thin text-[48px] leading-none text-white/25 transition-colors duration-300 group-hover:text-white">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="bg-white px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.22em] text-black">
          {doc.language}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[#686868]">
        <Icon name={icon} size={13} />
        <span className="text-[8.5px] uppercase tracking-[0.28em]">{doc.kind}</span>
      </div>

      <h3 className="mt-2.5 pulse-display text-[24px] leading-[1.05] text-white">
        {doc.title}
      </h3>
      <p className="mt-1.5 break-all font-mono text-[9px] text-[#686868]">{doc.name}</p>
      <p className="mt-4 flex-1 text-[11.5px] leading-[1.85] text-white/60">{doc.description}</p>

      <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10">
        <Stat label="Halaman" value={formatNumber(doc.pages)} />
        <Stat label="Chunk" value={formatNumber(doc.chunks)} />
        <Stat label="Token" value={`${(doc.tokens / 1000).toFixed(1)}k`} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {doc.tags.map((t) => (
          <span
            key={t}
            className="border border-white/15 px-2 py-0.5 text-[8px] uppercase tracking-[0.16em] text-white/55"
          >
            {t.trim()}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
        <p className="flex items-center gap-1.5 text-[8px] uppercase tracking-[0.16em] text-[#686868]">
          <Icon name="shield" size={10} />
          <span className="line-clamp-1">{doc.license}</span>
        </p>
        <button
          type="button"
          onClick={exploreDoc}
          className="pulse-underline shrink-0 text-[8.5px] font-medium uppercase tracking-[0.24em] text-white/80 hover:text-white"
        >
          Eksplorasi →
        </button>
      </div>
    </article>
  );
}

export function LibraryPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="animate-fade-up">
        <p className="flex items-center gap-2.5 text-[9px] uppercase tracking-[0.34em] text-[#686868]">
          <span className="h-1.5 w-1.5 rotate-45 bg-white" />
          Korpus Terindeks
        </p>
        <h2 className="mt-4 pulse-display-thin text-[clamp(44px,8vw,82px)] leading-[0.9] text-white">
          Tiga Dokumen <span className="pulse-outline-text">Sumber</span>
        </h2>
        <p className="mt-4 max-w-2xl text-[12px] leading-[1.9] text-white/55">
          Semua jawaban Zenos dibatasi secara ketat hanya pada koleksi terindeks ini. Korpus
          sengaja lintas bahasa — regulasi hukum Indonesia dan korpus teknis sistem operasi
          berbahasa Inggris.
        </p>
      </div>

      {/* Monumental Pulse KPI Monolith */}
      <div className="mt-8 grid grid-cols-2 gap-px border border-white/15 bg-white/10 sm:grid-cols-4">
        {[
          { label: "Dokumen", value: String(CORPUS_TOTALS.docs).padStart(2, "0") },
          { label: "Halaman", value: formatNumber(CORPUS_TOTALS.pages) },
          { label: "Chunk", value: formatNumber(CORPUS_TOTALS.chunks) },
          { label: "Token", value: `${(CORPUS_TOTALS.tokens / 1000).toFixed(0)}K` },
        ].map((s) => (
          <div key={s.label} className="bg-black/80 p-5 backdrop-blur-md">
            <p className="pulse-display-thin text-[clamp(34px,5vw,52px)] leading-none text-white">
              {s.value}
            </p>
            <p className="mt-2.5 text-[8.5px] uppercase tracking-[0.26em] text-[#686868]">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-px border border-white/15 bg-white/10 md:grid-cols-3">
        {CORPUS_DOCS.map((doc, i) => (
          <DocCard key={doc.id} doc={doc} index={i} />
        ))}
      </div>

      <div className="mt-6 flex items-start gap-3.5 border border-white/10 bg-black/70 p-4 backdrop-blur-md">
        <Icon name="globe" size={14} className="mt-0.5 shrink-0 text-white/45" />
        <p className="text-[10.5px] leading-[1.85] text-white/50">
          <span className="font-semibold uppercase tracking-[0.14em] text-white/85">
            Atribusi.
          </span>{" "}
          UU No. 27/2022 adalah peraturan perundang-undangan yang tidak dilindungi hak cipta (UU
          No. 28/2014 Pasal 42). Artikel Wikipedia berlisensi CC BY-SA 4.0 dengan daftar URL
          tertanam di header file korpus. Qdrant (Apache-2.0), BGE-M3 &amp; bge-reranker (MIT),
          FastAPI (MIT).
        </p>
      </div>
    </div>
  );
}
