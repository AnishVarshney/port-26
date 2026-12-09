"use client"

import type { KeyboardEvent } from "react"
import { motion } from "framer-motion"
import type { KeyboardPipelineSim } from "@/hooks/vtn-v3/use-keyboard-pipeline-sim"

const MODIFIERS = [
  ["shift", "Shift"],
  ["layer", "123"],
  ["space", "Space"],
  ["backspace", "Backspace"],
  ["return", "Return"],
] as const

export function KeyboardEngineBench({ sim }: { sim: KeyboardPipelineSim }) {
  const custom = sim.engine === "custom"

  return (
    <div className="mt-16 grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-6">
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40">MODULE_A · INPUT</p>
        <h3 className="mt-2 text-2xl font-medium tracking-tight">Keycap bench</h3>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Keyboard engine">
          <EnginePill
            pressed={sim.engine === "system"}
            onClick={() => sim.setEngine("system")}
            label="System Keyboard (Unpredictable Safe-Area / Accessory Jumps)"
          />
          <EnginePill
            pressed={custom}
            onClick={() => sim.setEngine("custom")}
            label="VTN Custom Keyboard (Deterministic 260pt Frame & Direct Buffer)"
          />
        </div>

        <div
          className="relative mt-8"
          style={{
            minHeight: custom ? 260 : 220 + sim.frameJump,
            background: "radial-gradient(120% 80% at 50% 0%, rgba(255,45,85,0.16), transparent 55%)",
          }}
        >
          <div className="border-b border-white/[0.08] px-1 py-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-white/35">INPUT_BUFFER</p>
            <p className="mt-2 min-h-7 truncate font-mono text-lg text-white" aria-live="polite">
              {sim.buffer.length > 0 ? sim.buffer : <span className="text-white/25">∅</span>}
              <span className="ml-0.5 inline-block h-5 w-px translate-y-0.5 bg-[#FF2D55]" aria-hidden />
            </p>
          </div>

          <div
            role="group"
            aria-label="Tactile keycaps"
            tabIndex={0}
            onKeyDown={(event) => onPhysicalKey(event, sim.applyKey)}
            className="mt-4 outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]"
          >
            <div className="flex gap-1.5">
              {sim.row.map((key) => (
                <Keycap
                  key={key}
                  label={sim.symbolLayer || !(sim.shift || sim.capsLock) ? key : key.toUpperCase()}
                  pressed={sim.lastKey === key && sim.pressCount > 0}
                  onPress={() => sim.applyKey(key)}
                />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {MODIFIERS.map(([id, label]) => (
                <Keycap
                  key={id}
                  label={label}
                  compact
                  active={
                    (id === "shift" && (sim.shift || sim.capsLock)) || (id === "layer" && sim.symbolLayer)
                  }
                  onPress={() => sim.applyKey(id)}
                />
              ))}
            </div>
          </div>
          <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-white/35">
            {custom ? "FRAME 260pt · LOCKED" : `FRAME ${220 + sim.frameJump}pt · ACCESSORY SHIFT`}
            {sim.capsLock ? " · CAPS" : sim.shift ? " · SHIFT" : ""}
            {sim.symbolLayer ? " · SYMBOLS" : ""}
          </p>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-6">
        <p className="font-mono text-[10px] tracking-[0.18em] text-white/40">PIPELINE</p>
        <h3 className="mt-2 text-2xl font-medium tracking-tight">Four stages, one press</h3>
        <p className="mt-2 font-mono text-[11px] text-white/45">
          {sim.lastKey ? `LAST ${sim.lastKey.toUpperCase()}` : "WAITING"}
          {custom ? ` · ${sim.totalMs.toFixed(1)}ms COMMIT` : " · UNMETERED"}
        </p>
        <ol className="mt-6">
          {sim.stages.map((stage, index) => {
            const lit = sim.pressCount > 0
            return (
              <li key={stage.index} className="border-t border-white/[0.08] py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#FF2D55]">{stage.index}</p>
                    <p className="mt-1 text-sm text-white">{stage.title}</p>
                    <p className="mt-1 text-sm text-white/50">{stage.detail}</p>
                  </div>
                  <p className="shrink-0 font-mono text-sm text-white">{stage.ms === null ? "—" : `${stage.ms.toFixed(1)}ms`}</p>
                </div>
                <div className="mt-3 h-px bg-white/[0.08]">
                  {lit && (
                    <motion.div
                      key={`${sim.pressCount}-${stage.index}`}
                      className="h-px origin-left"
                      style={{ background: custom ? "#10B981" : "#FF2D55" }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ type: "spring", stiffness: 220, damping: 28, delay: index * 0.05 }}
                    />
                  )}
                </div>
              </li>
            )
          })}
        </ol>
        <div className="mt-2 grid gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
          <Callout title="Deterministic Viewport Geometry" body="The custom keyboard owns a fixed 260pt frame, so search and the editor never reflow when it appears." />
          <Callout title="Custom Mode & Action Keys" body="Shift, caps lock, and the symbol layer resolve in the app before a glyph is written." />
          <Callout title="Unified Search & Editor Behavior" body="The same buffer commit feeds search filtering and the writing surface." />
        </div>
      </div>
    </div>
  )
}

function EnginePill({ pressed, label, onClick }: { pressed: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`max-w-full rounded-full border px-3 py-2 text-left text-xs leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55] ${
        pressed ? "border-[#FF2D55] text-white" : "border-white/[0.08] text-white/55"
      }`}
    >
      {label}
    </button>
  )
}

function Keycap({
  label,
  onPress,
  active,
  compact,
}: {
  label: string
  onPress: () => void
  pressed?: boolean
  active?: boolean
  compact?: boolean
}) {
  return (
    <motion.button
      type="button"
      onClick={onPress}
      whileTap={{ y: 2, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 600, damping: 24 }}
      className={`relative min-h-11 min-w-0 flex-1 rounded-[10px] text-[13px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55] ${
        compact ? "px-1" : "px-0"
      }`}
      style={{
        background: active
          ? "linear-gradient(180deg, #ff5d7a 0%, #c41440 55%, #8e0d2e 100%)"
          : "linear-gradient(180deg, #3c3c42 0%, #242428 42%, #16161a 100%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.38), 0 4px 0 #09090b",
      }}
    >
      {label}
    </motion.button>
  )
}

function Callout({ title, body }: { title: string; body: string }) {
  return (
    <div className="min-w-0 border-white/[0.08] sm:border-l sm:pl-4">
      <p className="text-sm text-white">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-white/50">{body}</p>
    </div>
  )
}

function onPhysicalKey(event: KeyboardEvent<HTMLDivElement>, apply: (key: string) => void) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === "Shift") {
    event.preventDefault()
    apply("shift")
    return
  }
  if (event.key === "Backspace") {
    event.preventDefault()
    apply("backspace")
    return
  }
  if (event.key === " ") {
    event.preventDefault()
    apply("space")
    return
  }
  if (event.key === "Enter") {
    event.preventDefault()
    apply("return")
    return
  }
  if (event.key === "\\" || event.key === "#") {
    event.preventDefault()
    apply("layer")
    return
  }
  if (/^[a-z0-9.@-]$/i.test(event.key)) {
    event.preventDefault()
    apply(event.key.toLowerCase())
  }
}
