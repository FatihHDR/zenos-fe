export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="group flex select-none items-center gap-3.5">
      {/* Pulse concentric reticle + diamond emblem */}
      <span className="relative grid h-9 w-9 place-items-center border border-white/20 transition-colors duration-300 group-hover:border-white/70">
        <span className="pointer-events-none absolute inset-1 rounded-full border border-white/20 transition-transform duration-500 group-hover:scale-110" />
        <span className="h-2 w-2 rotate-45 bg-white transition-transform duration-500 group-hover:rotate-[135deg]" />
      </span>
      {!collapsed && (
        <span className="flex flex-col items-start leading-none">
          <span className="text-[7.5px] font-medium uppercase tracking-[0.42em] text-white/45">
            HYBRID RAG
          </span>
          <span className="mt-1.5 inline-block bg-white px-2 py-[3px] text-[10px] font-bold uppercase leading-none tracking-[0.44em] text-black">
            ZENOS
          </span>
        </span>
      )}
    </div>
  );
}
