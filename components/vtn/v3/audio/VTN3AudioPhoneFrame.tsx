"use client"

import type { ReactNode } from "react"
import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import { ChevronLeft, ChevronUp, Ellipsis, Mic, Moon, Pause, Pencil, Play, RotateCcw, ScanLine, Sparkles, Sun } from "lucide-react"
import { AudioGenerationSheet } from "@/components/vtn/v3/audio/AudioGenerationSheet"
import { AudioOptionsSheets } from "@/components/vtn/v3/audio/AudioOptionsSheets"
import {
  CHAPTER_TITLE,
  STORY_TITLE,
  formatClock,
  narratorById,
  studioTone,
  type AudioStudio,
} from "@/hooks/vtn-v3/use-vtn3-audio-studio"

export function VTN3AudioPhoneFrame({ studio }: { studio: AudioStudio }) {
  const tone = studioTone(studio.appearance)
  const ratio = studio.timeline.duration > 0 ? Math.min(1, studio.currentTime / studio.timeline.duration) : 0

  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 -z-10 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${studio.activeNarrator.mesh[0]}55, ${studio.activeNarrator.mesh[2]}22 55%, transparent 72%)` }}
      />
      <div className="rounded-[44px] bg-[#0A0A0C] p-2 shadow-[0_30px_80px_rgba(17,17,19,0.18)]">
        <div className="relative flex h-[640px] flex-col overflow-hidden rounded-[36px] sm:h-[700px]" style={{ background: tone.bg, color: tone.text }}>
          <div className="flex items-center justify-between px-5 pt-3 font-mono text-[11px]">
            <span>9:41</span>
            <button
              type="button"
              onClick={() => studio.setAppearance(studio.appearance === "light" ? "dark" : "light")}
              className="flex items-center gap-1 rounded-full border px-2 py-1 text-[10px]"
              style={{ borderColor: tone.line }}
              aria-label={studio.appearance === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {studio.appearance === "light" ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              {studio.appearance === "light" ? "Dark" : "Light"}
            </button>
          </div>

          <div className="flex items-center gap-2 px-3 pt-2">
            <button type="button" aria-label="Back" onClick={studio.back} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: tone.card }}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="min-w-0 flex-1 truncate text-center text-[15px] font-medium">{CHAPTER_TITLE}</h3>
            {studio.mode === "audio" ? (
              <span className="relative flex h-9 w-9 items-center justify-center" aria-label={studio.isSynthesizing ? "Synthesizing" : "Synthesis idle"}>
                <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke={tone.line} strokeWidth="2.5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#FF2D55"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.max(0.08, studio.synthesisProgress) * 88} 88`}
                  />
                </svg>
              </span>
            ) : (
              <button type="button" aria-label="Note options" className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: tone.card }}>
                <Ellipsis className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-4">
            <p className="font-mono text-[10px] tracking-[0.16em]" style={{ color: tone.muted }}>{STORY_TITLE.toUpperCase()}</p>
            <div className="mt-3 space-y-3">
              {studio.paragraphs.map((paragraph, index) => {
                const narrator = narratorById(paragraph.narratorId)
                const active = paragraph.id === studio.activeParagraphId
                const playing = studio.isPlaying && studio.activeSegment?.id === paragraph.id
                const bound = paragraph.status === "audio_bound" && narrator
                const persisted = paragraph.status === "params_persisted" && narrator
                return (
                  <button
                    key={paragraph.id}
                    type="button"
                    onClick={() => studio.openParagraph(paragraph.id)}
                    className="block w-full rounded-2xl px-3 py-2 text-left text-[14px] leading-relaxed"
                    style={{
                      background: bound ? narrator.pastel : persisted ? `${narrator.pastel}88` : "transparent",
                      color: bound || persisted ? narrator.ink : tone.text,
                      outline: active ? `1.5px solid ${bound || persisted ? narrator.ink : tone.text}` : "none",
                      outlineOffset: 2,
                      boxShadow: playing ? "0 0 0 4px rgba(255,45,85,0.18)" : "none",
                    }}
                  >
                    <span className="mb-1 block font-mono text-[9px] tracking-[0.14em] opacity-60">P-{String(index + 1).padStart(2, "0")}</span>
                    {paragraph.text}
                  </button>
                )
              })}
            </div>
          </div>

          {studio.notice && (
            <p className="mx-4 mb-2 rounded-full px-3 py-1 text-center font-mono text-[10px]" style={{ background: tone.card, color: tone.muted }}>
              {studio.notice}
            </p>
          )}

          {studio.mode === "audio" && (
            <div className="mx-3 mb-2 rounded-[28px] px-4 py-3 shadow-[0_8px_24px_rgba(17,17,19,0.08)]" style={{ background: tone.card }}>
              <div className="relative h-2">
                <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                  {studio.timeline.segments.map((segment) => {
                    const narrator = narratorById(segment.narratorId)
                    return (
                      <button
                        key={segment.id}
                        type="button"
                        aria-label={`Seek to paragraph ${segment.id}`}
                        onClick={() => studio.seekToParagraph(segment.id)}
                        className="h-2 min-w-0 rounded-full"
                        style={{ flexGrow: segment.end - segment.start, flexBasis: 0, background: narrator?.pastel ?? "#E4E2DC" }}
                      />
                    )
                  })}
                </div>
                <span className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border border-white" style={{ left: `calc(${ratio * 100}% - 6px)`, background: "#FF2D55" }} />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[11px]" style={{ color: tone.muted }}>
                <span>{formatClock(studio.currentTime)}</span>
                <span>{formatClock(studio.timeline.duration)}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-5">
                <button type="button" aria-label="Back 5 seconds" onClick={() => studio.seekBy(-5)} className="font-mono text-[11px]" style={{ color: tone.muted }}>−5s</button>
                <button type="button" aria-label={studio.isPlaying ? "Pause" : "Play"} onClick={studio.togglePlayback} className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: tone.text, color: tone.bg }}>
                  {studio.isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                </button>
                <button type="button" aria-label="Forward 5 seconds" onClick={() => studio.seekBy(5)} className="font-mono text-[11px]" style={{ color: tone.muted }}>+5s</button>
              </div>
            </div>
          )}

          <LayoutGroup>
            <div className="flex items-center gap-2 px-3 pb-4">
              {studio.mode === "write" ? (
                <>
                  <motion.div layoutId="audio-dock-pill" className="flex min-w-0 flex-1 items-center gap-1 rounded-full px-2 py-2 shadow-[0_10px_24px_rgba(17,17,19,0.12)]" style={{ background: tone.dock }}>
                    <DockIcon label="OCR"><ScanLine className="h-4 w-4" /></DockIcon>
                    <DockIcon label="Ask AI"><Sparkles className="h-4 w-4" /></DockIcon>
                    <span className="inline-flex min-w-0 items-center gap-1 rounded-full border px-2 py-1 font-mono text-[10px]" style={{ borderColor: tone.line }}>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                      <span className="truncate">Google AI</span>
                    </span>
                    <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#FF2D55] text-white" aria-hidden>
                      <Mic className="h-3.5 w-3.5" />
                    </span>
                  </motion.div>
                  <motion.button layoutId="audio-dock-mode" type="button" aria-label="Enter audio mode" onClick={studio.enterAudio} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-[0_10px_24px_rgba(17,17,19,0.16)]" style={{ background: `linear-gradient(145deg, ${studio.activeNarrator.mesh[0]}, ${studio.activeNarrator.mesh[2]})` }}>
                    <Sparkles className="h-5 w-5" />
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button layoutId="audio-dock-mode" type="button" aria-label="Back to text editor" onClick={studio.enterWrite} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-[0_10px_24px_rgba(17,17,19,0.16)]" style={{ background: tone.dock, color: tone.text }}>
                    <Pencil className="h-4 w-4" />
                  </motion.button>
                  <motion.div layoutId="audio-dock-pill" className="flex min-w-0 flex-1 items-center gap-2 rounded-full px-2 py-2 shadow-[0_10px_24px_rgba(17,17,19,0.12)]" style={{ background: tone.dock }}>
                    <button type="button" onClick={studio.openAudioVideo} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px]" style={{ borderColor: tone.line }}>
                      {studio.outputMode === "audio" ? "Audio" : "Video"}
                      <ChevronUp className="h-3 w-3" />
                    </button>
                    <button type="button" aria-label={studio.isPlaying ? "Pause chapter" : "Play chapter"} onClick={studio.togglePlayback} className="ml-auto flex h-9 w-9 items-center justify-center rounded-full" style={{ background: tone.text, color: tone.bg }}>
                      {studio.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
                    </button>
                    <button type="button" aria-label="More options" onClick={studio.openMore} className="flex h-9 w-9 items-center justify-center rounded-full border" style={{ borderColor: tone.line }}>
                      <Ellipsis className="h-4 w-4" />
                    </button>
                  </motion.div>
                </>
              )}
            </div>
          </LayoutGroup>

          <AnimatePresence>
            {studio.sheet === "generation" && <AudioGenerationSheet studio={studio} tone={tone} />}
          </AnimatePresence>
          <AudioOptionsSheets studio={studio} tone={tone} />
        </div>
      </div>
      <button type="button" onClick={studio.resetDemo} className="mx-auto mt-4 flex items-center gap-1.5 rounded-full border border-[#E4E2DC] bg-white px-3 py-1.5 font-mono text-[11px] text-[#111113]">
        <RotateCcw className="h-3 w-3" />
        Reset Demo
      </button>
    </div>
  )
}

function DockIcon({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="flex h-8 w-8 items-center justify-center" aria-label={label} title={label}>
      {children}
    </span>
  )
}
