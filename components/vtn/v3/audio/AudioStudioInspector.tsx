"use client"

import { motion } from "framer-motion"
import { formatClock, narratorById, type AudioStudio, type ParagraphStatus } from "@/hooks/vtn-v3/use-vtn3-audio-studio"

const STEPS = [
  { step: 1 as const, label: "01. Tap Paragraph → Configure" },
  { step: 2 as const, label: "02. Persist Parameters Non-Destructively" },
  { step: 3 as const, label: "03. Synthesize & Scrub Multi-Voice Timeline" },
]

const NOTES = [
  {
    title: "Dual-Mode Editor Ergonomics",
    body: "Writing and acoustic direction stay on one surface, so voice choices never have to interrupt text selection.",
  },
  {
    title: "Non-Destructive Parameter Persistence",
    body: "Narrator, mood, pace, and direction can be kept on a paragraph and revised before any synthesis is committed.",
  },
  {
    title: "Segmented Timeline Orchestration",
    body: "Variable-length paragraph tracks map onto one chapter scrubber, so a tap seeks the voice that belongs to those words.",
  },
]

function statusLabel(status: ParagraphStatus) {
  if (status === "audio_bound") return "AUDIO_BOUND"
  if (status === "params_persisted") return "PARAMS_PERSISTED"
  return "UNCONFIGURED"
}

export function AudioStudioInspector({ studio }: { studio: AudioStudio }) {
  const paragraph = studio.activeParagraph
  const narrator = narratorById(paragraph?.narratorId) ?? (studio.sheet === "generation" ? studio.activeNarrator : null)
  const index = studio.paragraphs.findIndex((item) => item.id === paragraph?.id)
  const segment = studio.timeline.segments.find((item) => item.id === paragraph?.id)
  const mood = paragraph?.parameters.find((row) => row.key.toLowerCase() === "mood")?.value
  const pace = paragraph?.parameters.find((row) => row.key.toLowerCase() === "pace")?.value
  const live = studio.isPlaying || studio.isSynthesizing
  const mesh = (narrator ?? studio.activeNarrator).mesh

  return (
    <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
      <p className="font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">LIVE ACOUSTIC HARMONIC</p>
      <div className="mt-4 flex h-24 items-end gap-1 border-b border-[#E4E2DC] pb-4">
        {Array.from({ length: 18 }, (_, bar) => (
          <motion.span
            key={bar}
            className="min-w-0 flex-1 origin-bottom rounded-sm"
            style={{ background: `linear-gradient(180deg, ${mesh[0]}, ${mesh[2]})` }}
            animate={{ height: live ? 12 + ((bar * 17) % 56) : 8 }}
            transition={live ? { duration: 0.45 + (bar % 4) * 0.08, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" } : { duration: 0.3 }}
          />
        ))}
      </div>

      <div className="mt-6 border-y border-[#E4E2DC] py-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[12px] tracking-[0.14em]">P-{String(Math.max(1, index + 1)).padStart(2, "0")}</p>
          <span className="rounded-full bg-white px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-[#111113]">{paragraph ? statusLabel(paragraph.status) : "UNCONFIGURED"}</span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="h-10 w-10 shrink-0 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, ${mesh[0]}, ${mesh[1]} 50%, ${mesh[2]})` }} />
          <div className="min-w-0">
            <p className="truncate text-lg font-medium">{narrator?.name ?? "No narrator"}</p>
            <p className="truncate text-sm text-[#111113]/55">{narrator?.tag ?? "Choose a voice in the generation sheet"}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Tag label={mood ? `Mood · ${mood}` : "Mood · —"} />
          <Tag label={pace ? `Pace · ${pace}` : "Pace · —"} />
        </div>
        <p className="mt-4 font-mono text-[11px] text-[#111113]/50">
          {segment ? `${formatClock(segment.start)} – ${formatClock(segment.end)}` : "No segment on the scrubber yet"}
        </p>
      </div>

      <div className="mt-6">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">GUIDED WORKFLOW</p>
        <div className="mt-3 divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
          {STEPS.map((item) => {
            const active = studio.walkthrough === item.step
            return (
              <button
                key={item.step}
                type="button"
                aria-pressed={active}
                onClick={() => studio.runWalkthrough(item.step)}
                className="flex w-full items-center gap-3 py-3 text-left text-sm"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: active ? "#FF2D55" : "#E4E2DC" }} />
                <span className={active ? "text-[#111113]" : "text-[#111113]/70"}>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-6 border-t border-[#E4E2DC] pt-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {NOTES.map((note, index) => (
          <div key={note.title} className={index > 0 ? "sm:border-l sm:border-[#E4E2DC] sm:pl-6 lg:border-l-0 lg:pl-0 xl:border-l xl:pl-6" : ""}>
            <h3 className="text-sm font-medium">{note.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#111113]/65">{note.body}</p>
          </div>
        ))}
      </div>
    </aside>
  )
}

function Tag({ label }: { label: string }) {
  return <span className="rounded-full border border-[#E4E2DC] bg-white px-2.5 py-1 font-mono text-[10px] text-[#111113]">{label}</span>
}
