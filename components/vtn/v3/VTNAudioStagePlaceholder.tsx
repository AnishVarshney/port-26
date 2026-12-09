"use client"

import { useState } from "react"
import { motion, MotionConfig } from "framer-motion"

const ORBS = [
  { color: "#FFC7A8", className: "left-[8%] top-16 h-56 w-56", delay: 0 },
  { color: "#D7C8FF", className: "right-[12%] top-24 h-64 w-64", delay: 0.4 },
  { color: "#B7DCFF", className: "bottom-24 left-[28%] h-48 w-48", delay: 0.8 },
  { color: "#FF2D55", className: "bottom-10 right-[22%] h-40 w-40", delay: 1.1 },
]

const STATES = [
  {
    id: "unconfigured",
    index: "01",
    title: "Unconfigured",
    detail: "The paragraph is still writing. No narrator, mood, pace, or direction is attached, and the timeline lane stays quiet.",
    tone: "#111113",
  },
  {
    id: "persisted",
    index: "02",
    title: "Parameters Persisted",
    detail: "Narrator, Mood, Pace, and Narration Direction stay with the paragraph. Nothing is synthesized until those choices are in place.",
    tone: "#7A6BB5",
  },
  {
    id: "bound",
    index: "03",
    title: "Audio Bound & Playable",
    detail: "The segment takes a color on the scrubber. Play and seek stay inside the same editor, beside the words they belong to.",
    tone: "#FF2D55",
  },
] as const

const LANES = [
  { grow: 1.8, tone: "#D9D6CE" },
  { grow: 2.7, tone: "#C7B7F0" },
  { grow: 1.4, tone: "#9FD0F2" },
  { grow: 2.2, tone: "#FF2D55" },
  { grow: 1.1, tone: "#F3C2AE" },
]

export function VTNAudioStagePlaceholder() {
  const [active, setActive] = useState<(typeof STATES)[number]["id"]>("persisted")
  const current = STATES.find((state) => state.id === active) ?? STATES[1]

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="vtn-audio-studio-heading" className="relative overflow-x-hidden bg-[#F6F5F0] text-[#111113]">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {ORBS.map((orb) => (
            <motion.div
              key={orb.color}
              className={`absolute rounded-full blur-3xl ${orb.className}`}
              style={{ backgroundColor: orb.color, opacity: 0.55 }}
              animate={{ y: [0, -18, 0], x: [0, 12, 0] }}
              transition={{ duration: 9, delay: orb.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#111113]/55">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
              <span className="relative h-2 w-2 rounded-full bg-[#FF2D55]" />
            </span>
            VOLUME_III // PHASE_08 · MULTI-VOICE_AUDIO_STUDIO
          </p>
          <h2 id="vtn-audio-studio-heading" className="mt-6 max-w-4xl text-4xl font-medium tracking-tight sm:text-6xl">
            Turning static notes into a multi-voice, paragraph-level audio studio.
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#111113]/70 sm:text-lg">
            Writing and listening share one editor. Each paragraph can carry a narrator, a mood, a pace, and a narration direction before any audio is made, and those choices survive a rewrite. A color-coded scrubber then lets a reader move across the finished segments without leaving the page they wrote.
          </p>

          <div className="mt-12 h-px bg-[#E4E2DC]" />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#111113]/50">INTERACTIVE AUDIO STUDIO — MOUNTING NEXT</p>
            <p className="font-mono text-[11px] text-[#111113]/45">{current.index} · {current.title}</p>
          </div>

          <div className="mt-6 grid border-y border-[#E4E2DC] sm:grid-cols-3" role="listbox" aria-label="Paragraph audio states">
            {STATES.map((state, index) => {
              const selected = state.id === active
              return (
                <button
                  key={state.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => setActive(state.id)}
                  className={`px-0 py-6 text-left sm:px-6 sm:py-8 ${index > 0 ? "border-t border-[#E4E2DC] sm:border-t-0 sm:border-l" : ""}`}
                >
                  <span className="font-mono text-[10px] tracking-[0.16em]" style={{ color: state.tone }}>
                    {state.index}
                  </span>
                  <span className="mt-3 block text-lg font-medium tracking-tight">{state.title}</span>
                  <span className="mt-3 block h-px w-10" style={{ backgroundColor: selected ? state.tone : "#E4E2DC" }} />
                </button>
              )
            })}
          </div>

          <p className="max-w-2xl pt-6 text-sm leading-relaxed text-[#111113]/70 sm:text-base">{current.detail}</p>

          <div className="mt-10 border-t border-[#E4E2DC] pt-6">
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">
              <span>MULTI-SEGMENT SCRUBBER</span>
              <span>{active === "unconfigured" ? "NO AUDIO BOUND" : active === "persisted" ? "PARAMETERS HELD" : "PLAYABLE"}</span>
            </div>
            <div className="flex h-14 min-w-0 items-end gap-1.5">
              {LANES.map((lane, index) => {
                const lit = active === "bound" || (active === "persisted" && index < 3)
                return (
                  <motion.div
                    key={lane.tone}
                    className="min-w-0 rounded-sm"
                    style={{ flexGrow: lane.grow, flexBasis: 0, backgroundColor: lit ? lane.tone : "#E4E2DC" }}
                    animate={{ height: lit ? 56 - index * 6 : 10 }}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  />
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
