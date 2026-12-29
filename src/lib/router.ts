import { useEffect, useState } from "react";

export type Route = "ask" | "search" | "library" | "system" | "about";

const ROUTES: Route[] = ["ask", "search", "library", "system", "about"];

export const ROUTE_CHAPTERS: Record<
  Route,
  { index: string; title: string; subtitle: string }
> = {
  ask: { index: "01", title: "ASK", subtitle: "GROUNDED CITATION STAGE" },
  search: { index: "02", title: "EXPLORE", subtitle: "HYBRID RRF · 25 CANDIDATES" },
  library: { index: "03", title: "CORPUS", subtitle: "03 DOCS · 223 CHUNKS" },
  system: { index: "04", title: "SYSTEM", subtitle: "LIVE SIGNAL DIAGNOSTICS" },
  about: { index: "05", title: "ABOUT", subtitle: "ARCHITECTURE & MANIFESTO" },
};

export function routeFromPath(path: string): Route {
  const clean = path.split("?")[0];
  const segment = clean.split("/")[1] as Route;
  return ROUTES.includes(segment) ? segment : "ask";
}

interface Location {
  pathname: string;
  search: string;
}

function readLocation(): Location {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

let location: Location = readLocation();
const listeners = new Set<() => void>();

function emit() {
  location = readLocation();
  listeners.forEach((listener) => listener());
}

export function navigate(path: string): void {
  window.history.pushState(null, "", path);
  emit();
}

export function useRoute(): { route: Route; params: URLSearchParams } {
  const [loc, setLoc] = useState<Location>(location);

  useEffect(() => {
    const onChange = () => setLoc(readLocation());
    listeners.add(onChange);
    window.addEventListener("popstate", onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("popstate", onChange);
    };
  }, []);

  const segment = loc.pathname.split("/")[1] as Route;
  const route = ROUTES.includes(segment) ? segment : "ask";
  const params = new URLSearchParams(loc.search);

  return { route, params };
}
