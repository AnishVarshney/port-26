"use client"

import { MotionConfig } from "framer-motion"
import { AudioStudioInspector } from "@/components/vtn/v3/audio/AudioStudioInspector"
import { VTN3AudioPhoneFrame } from "@/components/vtn/v3/audio/VTN3AudioPhoneFrame"
import { useVTN3AudioStudio } from "@/hooks/vtn-v3/use-vtn3-audio-studio"

export function VTN3AudioStudioSection() {
  const studio = useVTN3AudioStudio()

  return (
    <MotionConfig reducedMotion="user">
      <section id="audio-studio" aria-labelledby="vtn-audio-studio-heading" className="relative scroll-mt-24 overflow-x-hidden bg-[#F6F5F0] text-[#111113]">
        <div
          aria-hidden
          className="pointer-events-none absolute left-[-8%] top-10 h-64 w-64 rounded-full blur-3xl"
          style={{ background: `${studio.activeNarrator.mesh[0]}55` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-6%] top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ background: `${studio.activeNarrator.mesh[2]}44` }}
        />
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
            Writing and listening share one editor. A paragraph can hold a narrator, a mood, a pace, and a narration direction before any audio is made, and the chapter scrubber stays aligned with those voices.
          </p>
          <div className="mt-12 h-px bg-[#E4E2DC]" />
          <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <VTN3AudioPhoneFrame studio={studio} />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <AudioStudioInspector studio={studio} />
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
