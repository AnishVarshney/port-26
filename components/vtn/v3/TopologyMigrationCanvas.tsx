"use client"

import { LayoutGroup, motion } from "framer-motion"
import { Radio, Server, Smartphone } from "lucide-react"
import { useArchitectureSim, type TopologyMode } from "@/hooks/vtn-v3/use-architecture-sim"

const MODES: { id: TopologyMode; label: string }[] = [
  { id: "legacy", label: "LEGACY: Cloud Functions (v2)" },
  { id: "unified", label: "UNIFIED: Express API Core (v3)" },
]

export function TopologyMigrationCanvas() {
  const sim = useArchitectureSim()

  const run = () => {
    const reduce =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    sim.simulate(reduce ? 0 : 720)
  }

  return (
    <section aria-labelledby="topology-heading" className="mt-16 md:mt-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#F59E0B]">MODULE_02</p>
          <h3 id="topology-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            Fragmented functions vs. one Express core
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            Six independent Cloud Functions each woke cold and carried their own auth copy. v3 folds those routes behind a single iOS APIClient and one middleware chain.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="API topology"
          className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:w-auto md:min-w-[28rem]"
        >
          {MODES.map((item) => {
            const selected = sim.mode === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`topology-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="topology-panel"
                onClick={() => sim.setMode(item.id)}
                className={`min-h-11 rounded-full border px-3 py-2 text-left font-mono text-[11px] tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709] ${
                  selected
                    ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]"
                    : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div
        id="topology-panel"
        role="tabpanel"
        aria-labelledby={`topology-tab-${sim.mode}`}
        className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#0c0c10]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-white/45">
            <Server className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden />
            {sim.mode === "legacy" ? "scatter.topology" : "gateway.topology"}
          </div>
          <button
            type="button"
            onClick={run}
            disabled={sim.isSimulating}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F59E0B] px-4 text-sm font-semibold text-black transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0c10] disabled:cursor-wait disabled:opacity-60"
          >
            <Radio className="h-4 w-4" aria-hidden />
            {sim.isSimulating ? "Packet in flight" : "Simulate Client Request"}
          </button>
        </div>

        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
          <LayoutGroup>
            <div className="min-w-0">
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3">
                <Smartphone className="h-4 w-4 shrink-0 text-white/70" aria-hidden />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-wider text-white/40">IOS_CLIENT</p>
                  <p className="truncate text-sm text-white">
                    {sim.mode === "legacy" ? "Six service callers, six base URLs" : "APIClient → Unified Express Gateway"}
                  </p>
                </div>
              </div>

              {sim.mode === "unified" && (
                <ol className="mb-4 flex flex-wrap gap-2" aria-label="Shared middleware">
                  {sim.middleware.map((name, index) => (
                    <li key={name}>
                      <motion.span
                        layout="position"
                        className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[10px] text-[#10B981]"
                      >
                        <span className="text-white/40">{index + 1}</span>
                        {name}
                      </motion.span>
                    </li>
                  ))}
                </ol>
              )}

              <div
                className={
                  sim.mode === "legacy"
                    ? "grid grid-cols-1 gap-3 min-[420px]:grid-cols-2"
                    : "rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.04] p-3"
                }
              >
                {sim.mode === "unified" && (
                  <p className="mb-3 font-mono text-[10px] tracking-[0.18em] text-[#F59E0B]">
                    EXPRESS_GATEWAY · WARM &lt;120ms
                  </p>
                )}
                <div className={sim.mode === "unified" ? "grid grid-cols-1 gap-2 min-[420px]:grid-cols-2" : "contents"}>
                  {sim.endpoints.map((endpoint) => {
                    const active = sim.inspectedId === endpoint.id
                    return (
                      <motion.button
                        key={endpoint.id}
                        type="button"
                        layoutId={endpoint.id}
                        onClick={() => sim.setInspectedId(endpoint.id)}
                        aria-pressed={active}
                        className={`min-w-0 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
                          active ? "border-[#F59E0B] bg-[#F59E0B]/10" : "border-white/10 bg-[#101014] hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-sm text-white">{endpoint.name}</span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                              sim.mode === "legacy" ? "bg-[#FF2D55]/15 text-[#FF2D55]" : "bg-[#10B981]/15 text-[#10B981]"
                            }`}
                          >
                            {sim.mode === "legacy" ? endpoint.coldStart : "<120ms"}
                          </span>
                        </div>
                        <p className="mt-2 truncate font-mono text-[11px] text-white/45">{endpoint.caller}</p>
                        {sim.mode === "legacy" && (
                          <p className="mt-2 text-[11px] leading-snug text-white/40">Duplicated auth middleware</p>
                        )}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            </div>
          </LayoutGroup>

          <div className="flex min-w-0 flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/40">INSPECT</p>
              <h4 className="mt-2 font-mono text-lg text-white">{sim.inspected.name}</h4>
              <p className="mt-1 text-sm text-white/55">
                {sim.mode === "legacy" ? sim.inspected.note : "Mounted as a route on the shared Express core. Callers no longer know the function URL."}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <dt className="font-mono text-[10px] text-white/35">Caller</dt>
                  <dd className="mt-1 text-sm text-white">{sim.inspected.caller}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] text-white/35">Path</dt>
                  <dd className="mt-1 text-sm text-white">{sim.mode === "legacy" ? sim.inspected.coldStart : "96ms warm"}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/40">REQUEST_LIFECYCLE</p>
              <ol className="mt-3 space-y-2" aria-live="polite">
                {sim.phases.map((phase, index) => {
                  const reached = sim.phaseIndex !== null && index <= sim.phaseIndex
                  const current = sim.phaseIndex === index
                  return (
                    <li
                      key={phase.id}
                      className={`rounded-xl border px-3 py-2 ${
                        current
                          ? "border-[#F59E0B] bg-[#F59E0B]/10"
                          : reached
                            ? "border-white/15 bg-white/[0.03]"
                            : "border-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-white">{phase.label}</span>
                        <span className="font-mono text-[10px] text-white/40">{reached ? phase.elapsed : "—"}</span>
                      </div>
                    </li>
                  )
                })}
              </ol>
              {sim.log.length > 0 && (
                <ul className="mt-3 space-y-2 border-t border-white/10 pt-3">
                  {sim.log.map((line) => (
                    <li key={line.id} className="text-xs leading-relaxed text-white/60">
                      <span className="font-mono text-[#F59E0B]">{line.label}</span>
                      <span className="text-white/35"> · {line.elapsed}</span>
                      <span className="block text-white/50">{line.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
