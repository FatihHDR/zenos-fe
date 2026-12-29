import { useEffect, useState } from "react";
import { BottomHud } from "@/components/BottomHud";
import { PulseCursor } from "@/components/PulseCursor";
import { PulseStage } from "@/components/PulseStage";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import type { Status } from "@/components/StatusPill";
import { useHealth } from "@/hooks/useApi";
import { useRoute, type Route } from "@/lib/router";
import { AskPage } from "@/pages/AskPage";
import { ExplorePage } from "@/pages/ExplorePage";
import { LibraryPage } from "@/pages/LibraryPage";
import { SystemPage } from "@/pages/SystemPage";
import { AboutPage } from "@/pages/AboutPage";

const META: Record<
  Route,
  { index: string; title: string; subtitle: string; newChat: boolean }
> = {
  ask: {
    index: "01",
    title: "Tanya Jawab",
    subtitle: "Chat bersitasi atas korpus terindeks",
    newChat: true,
  },
  search: {
    index: "02",
    title: "Eksplorasi",
    subtitle: "Hybrid retrieval & cross-encoder reranking",
    newChat: false,
  },
  library: {
    index: "03",
    title: "Korpus",
    subtitle: "3 dokumen · 223 chunk · ~101k token",
    newChat: false,
  },
  system: {
    index: "04",
    title: "Sistem",
    subtitle: "Status & konfigurasi API live",
    newChat: false,
  },
  about: {
    index: "05",
    title: "Tentang",
    subtitle: "Arsitektur & evaluasi Hybrid RAG Zenos",
    newChat: false,
  },
};

export function App() {
  const { route, params } = useRoute();
  const { health, error, loading } = useHealth();
  const [navOpen, setNavOpen] = useState(false);

  const status: Status =
    loading && !health ? "loading" : error || !health ? "offline" : "online";
  const meta = META[route];

  useEffect(() => {
    setNavOpen(false);
  }, [route]);

  return (
    <div className="relative flex h-[100dvh] overflow-hidden bg-black text-white">
      {/* Interactive 3D-parallax Pulse sacred geometry & film grain stage */}
      <PulseStage />
      <PulseCursor />

      <Sidebar
        route={route}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        status={status}
        points={health?.points}
        collection={health?.collection}
      />

      {navOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setNavOpen(false)}
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
        />
      )}

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <TopBar
          index={meta.index}
          title={meta.title}
          subtitle={meta.subtitle}
          status={status}
          onMenu={() => setNavOpen(true)}
          showNewChat={meta.newChat}
        />

        <main className="relative min-h-0 flex-1 overflow-y-auto">
          {route === "ask" && <AskPage />}
          {route === "search" && <ExplorePage initialQuery={params.get("q") ?? ""} />}
          {route === "library" && <LibraryPage />}
          {route === "system" && <SystemPage />}
          {route === "about" && <AboutPage />}
        </main>

        <BottomHud />
      </div>
    </div>
  );
}
