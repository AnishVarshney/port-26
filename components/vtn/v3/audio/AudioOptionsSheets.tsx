"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Download, Headphones, Share, Sparkles, Video } from "lucide-react"
import type { AudioStudio, StudioTone } from "@/hooks/vtn-v3/use-vtn3-audio-studio"

export function AudioOptionsSheets({ studio, tone }: { studio: AudioStudio; tone: StudioTone }) {
  const open = studio.sheet === "audio-video" || studio.sheet === "more"
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-30 flex flex-col justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Dismiss sheet" className="absolute inset-0 bg-black/25" onClick={studio.closeSheet} />
          <motion.div
            role="dialog"
            aria-label={studio.sheet === "audio-video" ? "Audio or video" : "More options"}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 440, damping: 38 }}
            className="relative rounded-t-[28px] px-5 pb-5 pt-3"
            style={{ background: tone.bg, color: tone.text }}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full" style={{ background: tone.line }} />
            <div className="overflow-hidden rounded-[24px]" style={{ background: tone.card }}>
              {studio.sheet === "audio-video" ? (
                <>
                  <OptionRow
                    icon={<Headphones className="h-4 w-4" />}
                    label="Audio"
                    checked={studio.outputMode === "audio"}
                    onClick={() => {
                      studio.setOutputMode("audio")
                      studio.closeSheet()
                    }}
                    tone={tone}
                  />
                  <div className="mx-4 h-px" style={{ background: tone.line }} />
                  <OptionRow
                    icon={<Video className="h-4 w-4" />}
                    label="Video"
                    checked={studio.outputMode === "video"}
                    onClick={() => {
                      studio.setOutputMode("video")
                      studio.closeSheet()
                    }}
                    tone={tone}
                  />
                </>
              ) : (
                <>
                  <OptionRow icon={<Sparkles className="h-4 w-4" />} label="Generate Audio" onClick={studio.generateActive} tone={tone} />
                  <div className="mx-4 h-px" style={{ background: tone.line }} />
                  <OptionRow icon={<Share className="h-4 w-4" />} label="Share Audio" onClick={() => void studio.shareAudio()} tone={tone} />
                  <div className="mx-4 h-px" style={{ background: tone.line }} />
                  <OptionRow icon={<Download className="h-4 w-4" />} label="Download Audio" onClick={studio.downloadAudio} tone={tone} />
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function OptionRow({
  icon,
  label,
  checked,
  onClick,
  tone,
}: {
  icon: ReactNode
  label: string
  checked?: boolean
  onClick: () => void
  tone: StudioTone
}) {
  return (
    <button type="button" onClick={onClick} className="flex h-14 w-full items-center gap-3 px-4 text-left text-[15px]">
      <span className="flex h-6 w-6 items-center justify-center" style={{ color: tone.text }}>{icon}</span>
      <span className="flex-1">{label}</span>
      {checked && <Check className="h-4 w-4" />}
    </button>
  )
}
