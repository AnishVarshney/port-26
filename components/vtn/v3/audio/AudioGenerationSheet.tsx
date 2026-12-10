"use client"

import { motion } from "framer-motion"
import { Check, Plus, Trash2, X } from "lucide-react"
import {
  DIRECTION_WORD_LIMIT,
  NARRATORS,
  wordCount,
  type AudioStudio,
  type StudioTone,
} from "@/hooks/vtn-v3/use-vtn3-audio-studio"

export function AudioGenerationSheet({ studio, tone }: { studio: AudioStudio; tone: StudioTone }) {
  const draft = studio.draft
  if (!draft) return null
  const paragraph = studio.paragraphs.find((item) => item.id === draft.paragraphId)
  const excerpt = paragraph?.text ?? ""
  const words = wordCount(excerpt)
  const remaining = DIRECTION_WORD_LIMIT - wordCount(draft.direction)
  const ready = remaining >= 0

  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button type="button" aria-label="Close audio generation" className="absolute inset-0 bg-black/25" onClick={studio.closeSheet} />
      <motion.div
        role="dialog"
        aria-label="Audio Generation"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
        className="relative max-h-[88%] overflow-y-auto rounded-t-[28px] px-4 pb-4 pt-3"
        style={{ background: tone.bg, color: tone.text }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Close"
            onClick={studio.closeSheet}
            className="flex h-8 w-8 items-center justify-center rounded-full border"
            style={{ borderColor: tone.line, background: tone.card }}
          >
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-[15px] font-medium">Audio Generation</h3>
        </div>

        <div className="mt-4 rounded-2xl border px-3 py-3" style={{ background: tone.card, borderColor: tone.line }}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] tracking-[0.14em]" style={{ color: tone.muted }}>SELECTED FROM CHAPTER</p>
            <span className="rounded-full px-2 py-0.5 font-mono text-[10px]" style={{ background: tone.bg, color: tone.muted }}>
              {words} {words === 1 ? "word" : "words"}
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed">“{excerpt}”</p>
        </div>

        <p className="mt-4 text-[13px] font-medium">Choose your narrator</p>
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {NARRATORS.map((narrator) => {
            const selected = draft.narratorId === narrator.id
            return (
              <button
                key={narrator.id}
                type="button"
                onClick={() => studio.selectNarrator(narrator.id)}
                aria-pressed={selected}
                className="w-[108px] shrink-0 rounded-2xl border p-2 text-left"
                style={{
                  background: tone.card,
                  borderColor: selected ? tone.text : tone.line,
                  borderWidth: selected ? 1.5 : 1,
                }}
              >
                <span className="relative mx-auto block h-14 w-14">
                  <motion.span
                    className="absolute inset-0 rounded-full"
                    style={{ background: `radial-gradient(circle at 32% 30%, ${narrator.mesh[0]}, ${narrator.mesh[1]} 55%, ${narrator.mesh[2]})` }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                  {selected && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#111113] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-[13px] font-medium">{narrator.name}</span>
                <span className="mt-0.5 block text-[10px] leading-snug" style={{ color: tone.muted }}>{narrator.tag}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-[15px] font-medium">Parameters <span className="text-[12px] font-normal" style={{ color: tone.muted }}>(optional)</span></p>
          <button
            type="button"
            aria-label="Add parameter"
            onClick={studio.addParameter}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111113] text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2 rounded-2xl border px-2 py-2" style={{ background: tone.card, borderColor: tone.line }}>
          {draft.parameters.length === 0 ? (
            <p className="px-2 py-3 text-center text-[13px]" style={{ color: tone.muted }}>No parameters added yet.</p>
          ) : (
            <div className="space-y-2">
              {draft.parameters.map((row) => (
                <div key={row.id} className="flex min-w-0 items-center gap-1.5">
                  <input
                    value={row.key}
                    aria-label="Parameter name"
                    placeholder="e.g. Mood"
                    onChange={(event) => studio.updateParameter(row.id, "key", event.target.value)}
                    className="min-w-0 flex-1 rounded-xl border px-2 py-2 text-[12px] outline-none"
                    style={{ background: tone.bg, borderColor: tone.line, color: tone.text }}
                  />
                  <input
                    value={row.value}
                    aria-label="Parameter value"
                    placeholder="Value"
                    onChange={(event) => studio.updateParameter(row.id, "value", event.target.value)}
                    className="min-w-0 flex-1 rounded-xl border px-2 py-2 text-[12px] outline-none"
                    style={{ background: tone.bg, borderColor: tone.line, color: tone.text }}
                  />
                  <button type="button" aria-label="Remove parameter" onClick={() => studio.removeParameter(row.id)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ color: tone.muted }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-4 text-[15px] font-medium">Narration Direction</p>
        <div className="mt-2 rounded-2xl border px-3 py-2" style={{ background: tone.card, borderColor: tone.line }}>
          <textarea
            value={draft.direction}
            aria-label="Narration direction"
            placeholder="Tell the AI how you'd like this chapter to sound"
            rows={3}
            onChange={(event) => studio.updateDirection(event.target.value)}
            className="w-full resize-none bg-transparent text-[13px] outline-none"
            style={{ color: tone.text }}
          />
          <p className="text-right font-mono text-[10px]" style={{ color: tone.muted }}>{remaining} words left</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={studio.setParameters}
            className="rounded-full border px-2 py-3 text-[13px] font-medium disabled:opacity-40"
            style={{ borderColor: tone.text, background: tone.bg, color: tone.text }}
          >
            Set Parameters
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={studio.generateAudio}
            className="rounded-full px-2 py-3 text-[13px] font-medium disabled:opacity-40"
            style={{ background: tone.text, color: tone.bg }}
          >
            Generate Audio
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
