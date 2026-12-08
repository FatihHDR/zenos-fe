import { useEffect, useState } from "react";

export type Route = "ask" | "search" | "library" | "system" | "about";

const ROUTES: Route[] = ["ask", "search", "library", "system", "about"];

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
