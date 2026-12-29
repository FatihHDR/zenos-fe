import { useEffect, useState } from "react";
import { BottomHud } from "@/components/BottomHud";
import { FloatingNav } from "@/components/FloatingNav";
import { GlitchOverlay } from "@/components/GlitchOverlay";
import { PulseCursor } from "@/components/PulseCursor";
import { PulseStage } from "@/components/PulseStage";
import { ThreadDrawer } from "@/components/ThreadDrawer";
import { TransitionCurtain } from "@/components/TransitionCurtain";
import type { Status } from "@/components/StatusPill";
import { useHealth } from "@/hooks/useApi";
import { cn } from "@/lib/format";
import { usePulse } from "@/lib/pulseContext";
import { useRoute } from "@/lib/router";
import { AskPage } from "@/pages/AskPage";
import { ExplorePage } from "@/pages/ExplorePage";
import { LibraryPage } from "@/pages/LibraryPage";
import { SystemPage } from "@/pages/SystemPage";
import { AboutPage } from "@/pages/AboutPage";

export function App() {
  const { route, params } = useRoute();
  const { health, error, loading } = useHealth();
  const { setScene, transition } = usePulse();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const status: Status =
    loading && !health ? "loading" : error || !health ? "offline" : "online";

  useEffect(() => {
    setScene(route);
    setDrawerOpen(false);
  }, [route, setScene]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-white">
      {/* Full-bleed 5-chapter interactive 3D Make Me Pulse canvas */}
      <PulseStage />
      <TransitionCurtain />
      <GlitchOverlay />
      <PulseCursor />

      {/* Frameless floating corner & chapter chrome */}
      <FloatingNav route={route} onOpenThreads={() => setDrawerOpen(true)} />

      {/* Main full-bleed viewport with choreographed exit/enter kinematics */}
      <main
        key={route}
        className={cn(
          "relative z-10 h-full w-full overflow-y-auto will-change-transform",
          transition.phase === "in" ? "pulse-stage-exiting" : "pulse-stage-enter",
        )}
      >
        {route === "ask" && <AskPage onOpenThreads={() => setDrawerOpen(true)} />}
        {route === "search" && <ExplorePage initialQuery={params.get("q") ?? ""} />}
        {route === "library" && <LibraryPage />}
        {route === "system" && <SystemPage />}
        {route === "about" && <AboutPage />}
      </main>

      {/* Frameless floating bottom corners + 3px progress bar */}
      <BottomHud status={status} points={health?.points} />

      {/* Slide-over threads & mobile chapter drawer */}
      <ThreadDrawer
        open={drawerOpen}
        route={route}
        status={status}
        points={health?.points}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
