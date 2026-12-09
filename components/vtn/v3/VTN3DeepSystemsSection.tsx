"use client"

import { MotionConfig } from "framer-motion"
import { KeyboardEngineBench } from "@/components/vtn/v3/KeyboardEngineBench"
import { ShareAclMatrix } from "@/components/vtn/v3/ShareAclMatrix"
import { VolumeThreeBridge } from "@/components/vtn/v3/VolumeThreeBridge"
import { useKeyboardPipelineSim } from "@/hooks/vtn-v3/use-keyboard-pipeline-sim"
import { useShareAclMatrix } from "@/hooks/vtn-v3/use-share-acl-matrix"

export function VTN3DeepSystemsSection() {
  const keyboard = useKeyboardPipelineSim()
  const share = useShareAclMatrix()

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="vtn3-deep-systems-heading" className="overflow-x-hidden bg-[#060608] text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-72 w-[min(680px,100%)] -translate-x-1/2"
            style={{ background: "radial-gradient(circle, rgba(255,45,85,0.16), transparent 68%)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 top-80 h-64 w-64"
            style={{ background: "radial-gradient(circle, rgba(16,185,129,0.12), transparent 70%)" }}
          />

          <p className="relative flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-white/55">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
              <span className="relative h-2 w-2 rounded-full bg-[#FF2D55]" />
            </span>
            PHASE_07 // DEEP_SYSTEMS_&_CRAFT
          </p>
          <h2 id="vtn3-deep-systems-heading" className="relative mt-6 max-w-4xl text-4xl font-medium tracking-tight sm:text-6xl">
            Consumer polish needed its own engines.
          </h2>
          <p className="relative mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
            VTN 3.0 stopped borrowing the system keyboard and a generic share sheet. Search and the editor type into a keyboard whose frame never moves, and a note opens only after a public-link or email allowlist check the client can explain.
          </p>
          <div className="relative mt-10 h-px bg-white/[0.08]" />

          <KeyboardEngineBench sim={keyboard} />
          <div className="mt-20 h-px bg-white/[0.08]" />
          <ShareAclMatrix model={share} />
          <VolumeThreeBridge />
        </div>
      </section>
    </MotionConfig>
  )
}
