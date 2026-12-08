"use client"

import { MotionConfig, motion } from "framer-motion"
import { FrameStabilityProfiler } from "@/components/vtn/v3/FrameStabilityProfiler"
import { SecurityGateSimulator } from "@/components/vtn/v3/SecurityGateSimulator"
import { TopologyMigrationCanvas } from "@/components/vtn/v3/TopologyMigrationCanvas"

const TELEMETRY = [
  {
    label: "API Architecture",
    value: "N Cloud Functions → 1 Unified Express Core",
    accent: "#F59E0B",
  },
  {
    label: "Security Posture",
    value: "SSL Pinning + App Check + Verified Auth",
    accent: "#FF2D55",
  },
  {
    label: "Runtime Health",
    value: "60fps Main-Thread Lock / Zero-Freeze Target",
    accent: "#10B981",
  },
] as const

export function VTN3InfrastructureSection() {
  return (
    <MotionConfig reducedMotion="user">
    <section aria-labelledby="vtn-volume-ii-heading" className="relative overflow-x-hidden bg-[#070709] text-white">
      <div className="relative border-y border-white/10">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,122,255,0.35) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,45,85,0.28) 1px, transparent 1px)
            `,
            backgroundSize: "56px 56px",
          }}
          animate={{ backgroundPosition: ["0px 0px", "56px 28px"] }}
          transition={{ duration: 18, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-xs tracking-[0.18em] text-white sm:text-sm">
            <span className="text-[#007AFF]">RELEASE_v3.0</span>
            <span className="text-white/30">{" // "}</span>
            <span className="text-[#FF2D55]">PLATFORM_HARDENING</span>
          </p>
          <p className="font-mono text-[11px] text-white/45">VOLUME II · iOS client infrastructure</p>
        </div>
        <div className="h-px bg-gradient-to-r from-[#007AFF] via-[#FF2D55] to-[#F59E0B]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF2D55]/30 bg-[#FF2D55]/10 px-3 py-1.5">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF2D55]" />
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#FF2D55] sm:text-[11px]">
              PHASE_05 // INFRASTRUCTURE_&_HARDENING
            </span>
          </div>

          <h2
            id="vtn-volume-ii-heading"
            className="mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl"
          >
            Volume II
            <span className="mt-2 block text-white/45">The platform hardens.</span>
          </h2>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/60 md:text-lg">
            Organic traffic exposed what the first native rewrite still borrowed from a scatter of Cloud Functions: cold starts, drifting contracts, a wide trust boundary, and main-thread stalls under real note histories. v3 rebuilds the iOS client around one Express core, a zero-trust entry gate, and a frame budget that holds while people scroll and type.
          </p>

          <ul className="mt-8 grid gap-3 md:grid-cols-3">
            {TELEMETRY.map((item) => (
              <li
                key={item.label}
                className="min-w-0 rounded-2xl border border-white/10 bg-[#0c0c10]/90 px-4 py-4"
                style={{ boxShadow: `inset 3px 0 0 ${item.accent}` }}
              >
                <p className="font-mono text-[10px] tracking-[0.16em] text-white/40">{item.label}</p>
                <p className="mt-2 text-sm leading-snug text-white">{item.value}</p>
              </li>
            ))}
          </ul>

          <TopologyMigrationCanvas />
          <SecurityGateSimulator />
          <FrameStabilityProfiler />
        </div>
      </div>
    </section>
    </MotionConfig>
  )
}
