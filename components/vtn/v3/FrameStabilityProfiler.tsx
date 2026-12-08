"use client"

import { useMemo, useState, type KeyboardEvent } from "react"
import { Activity, Cpu, Layers, Timer } from "lucide-react"

const FRAME_COUNT = 60
const BUDGET_MS = 16.6
const SCALE_MS = 80

const SPIKES: Record<number, number> = {
  7: 52,
  14: 48,
  22: 71,
  29: 46,
  36: 63,
  44: 58,
  51: 49,
}

function beforeFrame(index: number) {
  return SPIKES[index] ?? 11 + ((index * 3) % 5)
}

function afterFrame(index: number) {
  return 12.4 + ((index * 5) % 4) * 0.8
}

const BEFORE = Array.from({ length: FRAME_COUNT }, (_, index) => beforeFrame(index))
const AFTER = Array.from({ length: FRAME_COUNT }, (_, index) => Number(afterFrame(index).toFixed(1)))

const FIXES = [
  {
    icon: Cpu,
    title: "Off-main-thread serialization & storage",
    symptom: "Large note histories parsed JSON and hit disk on the main thread.",
    fix: "Decode and persist on a background queue. The editor only receives a finished diff.",
    result: "UI lockups on long histories drop out of the scroll path.",
    accent: "#F59E0B",
  },
  {
    icon: Layers,
    title: "Lifecycle & observer leak elimination",
    symptom: "View transitions left observers and unfinished tasks attached.",
    fix: "Observers cancel in the matching lifecycle hook. Tasks are tied to the screen that started them.",
    result: "Crash clusters around push and pop transitions fall off.",
    accent: "#FF2D55",
  },
  {
    icon: Timer,
    title: "Render-cycle & scroll optimization",
    symptom: "Unthrottled editor updates and list invalidation blew the 16.6ms budget.",
    fix: "State diffs are debounced. Cells reuse layout and skip work that is off screen.",
    result: "Rapid scrolling and typing stay inside the frame budget.",
    accent: "#10B981",
  },
] as const

function peak(frames: number[]) {
  return Math.max(...frames)
}

export function FrameStabilityProfiler() {
  const [selected, setSelected] = useState(22)
  const [breachesOnly, setBreachesOnly] = useState(false)

  const beforePeak = useMemo(() => peak(BEFORE), [])
  const afterPeak = useMemo(() => peak(AFTER), [])
  const beforeBreaches = useMemo(() => BEFORE.filter((ms) => ms > BUDGET_MS).length, [])

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setSelected((index) => Math.min(FRAME_COUNT - 1, index + 1))
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      setSelected((index) => Math.max(0, index - 1))
    }
    if (event.key === "Home") {
      event.preventDefault()
      setSelected(0)
    }
    if (event.key === "End") {
      event.preventDefault()
      setSelected(FRAME_COUNT - 1)
    }
  }

  return (
    <section aria-labelledby="frames-heading" className="mt-16 md:mt-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#10B981]">MODULE_04</p>
          <h3 id="frames-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            Main-thread frame lab
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            Sixty frames, each with a 16.6ms budget. Before v3, JSON, disk, and unthrottled UI updates threw red spikes past 45ms. After, work leaves the main thread and the cadence stays green.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={breachesOnly}
          onClick={() => setBreachesOnly((value) => !value)}
          className={`min-h-11 rounded-full border px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
            breachesOnly ? "border-[#FF2D55] bg-[#FF2D55]/15 text-white" : "border-white/15 text-white/70"
          }`}
        >
          {breachesOnly ? "Showing budget breaches" : "Highlight budget breaches"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <FrameLane
          title="Before"
          caption="Main-thread blocking"
          frames={BEFORE}
          selected={selected}
          breachesOnly={breachesOnly}
          tone="hot"
          onSelect={setSelected}
          onKey={onKey}
        />
        <FrameLane
          title="After"
          caption="Background offload · debounced diffs"
          frames={AFTER}
          selected={selected}
          breachesOnly={breachesOnly}
          tone="cool"
          onSelect={setSelected}
          onKey={onKey}
        />
      </div>

      <p className="mt-3 font-mono text-xs text-white/50" aria-live="polite">
        Frame {selected + 1}/60 · before {BEFORE[selected].toFixed(1)}ms · after {AFTER[selected].toFixed(1)}ms · budget {BUDGET_MS}ms
      </p>
      <p className="mt-1 text-xs text-white/35">Arrow keys move the playhead when a timeline has focus.</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Before peak" value={`${beforePeak}ms`} hot />
        <Stat label="After peak" value={`${afterPeak.toFixed(1)}ms`} />
        <Stat label="Red frames" value={`${beforeBreaches} → 0`} />
        <Stat label="Budget" value="16.6ms" />
      </dl>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {FIXES.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.title} className="min-w-0 rounded-3xl border border-white/10 bg-[#0c0c10] p-5">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10"
                style={{ color: item.accent }}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h4 className="mt-4 text-base font-medium text-white">{item.title}</h4>
              <p className="mt-3 text-sm leading-relaxed text-white/50">{item.symptom}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{item.fix}</p>
              <p className="mt-3 font-mono text-[11px] leading-relaxed" style={{ color: item.accent }}>
                {item.result}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Stat({ label, value, hot = false }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0c0c10] px-3 py-3">
      <dt className="font-mono text-[10px] tracking-wide text-white/35">{label}</dt>
      <dd className={`mt-1 font-mono text-lg ${hot ? "text-[#FF2D55]" : "text-[#10B981]"}`}>{value}</dd>
    </div>
  )
}

function FrameLane({
  title,
  caption,
  frames,
  selected,
  breachesOnly,
  tone,
  onSelect,
  onKey,
}: {
  title: string
  caption: string
  frames: number[]
  selected: number
  breachesOnly: boolean
  tone: "hot" | "cool"
  onSelect: (index: number) => void
  onKey: (event: KeyboardEvent<HTMLDivElement>) => void
}) {
  return (
    <div className="min-w-0 rounded-3xl border border-white/10 bg-[#0c0c10] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className={`h-4 w-4 ${tone === "hot" ? "text-[#FF2D55]" : "text-[#10B981]"}`} aria-hidden />
            <h4 className="text-sm font-medium text-white">{title}</h4>
          </div>
          <p className="mt-1 truncate text-xs text-white/40">{caption}</p>
        </div>
        <span className="shrink-0 font-mono text-[10px] text-white/35">60 × 16.6ms</span>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${title} frame timeline`}
        aria-valuemin={1}
        aria-valuemax={60}
        aria-valuenow={selected + 1}
        aria-valuetext={`${frames[selected].toFixed(1)} milliseconds`}
        onKeyDown={onKey}
        className="relative h-36 rounded-2xl border border-white/5 bg-black/40 px-2 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
      >
        <div
          className="pointer-events-none absolute inset-x-2 border-t border-dashed border-white/20"
          style={{ bottom: `calc(${(BUDGET_MS / SCALE_MS) * 100}% + 0.5rem)` }}
          aria-hidden
        />
        <div className="flex h-full items-end gap-px">
          {frames.map((ms, index) => {
            const breach = ms > BUDGET_MS
            const dim = breachesOnly && !breach
            const height = Math.max(8, Math.min(100, (ms / SCALE_MS) * 100))
            const hot = tone === "hot" && breach
            return (
              <div
                key={`${title}-${index}`}
                className="flex h-full min-w-0 flex-1 items-end"
                onClick={() => onSelect(index)}
              >
                <span
                  className={`block w-full rounded-sm ${
                    selected === index ? "ring-1 ring-white" : ""
                  } ${dim ? "opacity-20" : "opacity-100"}`}
                  style={{
                    height: `${height}%`,
                    backgroundColor: hot ? "#FF2D55" : tone === "hot" ? "#F59E0B" : "#10B981",
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
