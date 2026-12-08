"use client"

import { motion } from "framer-motion"
import { Lock, Mail, ShieldCheck, ShieldX } from "lucide-react"
import { useSecurityGateSim, type GateKey, type RecoveryKind, type StageState } from "@/hooks/vtn-v3/use-security-gate-sim"

const CONTROLS: { key: GateKey; label: string; hint: string }[] = [
  { key: "ssl", label: "Valid SSL Certificate", hint: "Public-key hash matches a bundled pin" },
  { key: "appCheck", label: "Genuine App Check Token", hint: "DeviceCheck / App Attest on the Express call" },
  { key: "email", label: "Verified Email Account", hint: "Central policy at the app entry gate" },
]

const RECOVERY_TONE: Record<RecoveryKind, string> = {
  lockdown: "border-[#FF2D55]/50 bg-[#FF2D55]/10 text-[#FF2D55]",
  attestation: "border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#F59E0B]",
  "verify-email": "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]",
  unlock: "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]",
}

const STATE_LABEL: Record<StageState, string> = {
  pass: "Pass",
  fail: "Blocked",
  idle: "Not reached",
}

export function SecurityGateSimulator() {
  const { gates, outcome, toggle, reset } = useSecurityGateSim()
  const Icon = outcome.recovery === "unlock" ? ShieldCheck : ShieldX

  return (
    <section aria-labelledby="security-heading" className="mt-16 md:mt-24">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.22em] text-[#FF2D55]">MODULE_03</p>
        <h3 id="security-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Zero-trust gate
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          Every session has to clear transport pinning, App Check, and a verified email before the workspace opens. Break any link and the iOS client stops at that exact recovery state.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <fieldset className="min-w-0 rounded-3xl border border-white/10 bg-[#0c0c10] p-4 sm:p-5">
          <legend className="px-1 font-mono text-[10px] tracking-[0.18em] text-white/40">CLIENT_ASSERTIONS</legend>
          <div className="mt-3 space-y-3">
            {CONTROLS.map((control) => {
              const on = gates[control.key]
              return (
                <button
                  key={control.key}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => toggle(control.key)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm text-white">{control.label}</span>
                    <span className="mt-0.5 block text-xs text-white/40">{control.hint}</span>
                  </span>
                  <span
                    className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
                      on ? "border-[#10B981]/50 bg-[#10B981]/30" : "border-white/15 bg-white/5"
                    }`}
                    aria-hidden
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full transition-transform ${
                        on ? "translate-x-6 bg-[#10B981]" : "translate-x-0.5 bg-white/70"
                      }`}
                    />
                  </span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-4 min-h-11 rounded-full border border-white/15 px-4 text-sm text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]"
          >
            Restore all gates
          </button>
        </fieldset>

        <div className="min-w-0">
          <ol className="space-y-3">
            {outcome.stages.map((stage) => (
              <li key={stage.id}>
                <motion.article
                  layout="position"
                  className={`rounded-2xl border p-4 ${
                    stage.state === "pass"
                      ? "border-[#10B981]/30 bg-[#10B981]/[0.06]"
                      : stage.state === "fail"
                        ? "border-[#FF2D55]/40 bg-[#FF2D55]/10"
                        : "border-white/10 bg-[#0c0c10] opacity-70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.16em] text-white/40">{stage.kicker.toUpperCase()}</p>
                      <h4 className="mt-1 text-base font-medium text-white">{stage.title}</h4>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/10 px-2 py-1 font-mono text-[10px] text-white/70">
                      {STATE_LABEL[stage.state]}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{stage.summary}</p>
                </motion.article>
              </li>
            ))}
          </ol>

          <div className={`mt-4 rounded-2xl border p-4 ${RECOVERY_TONE[outcome.recovery]}`} aria-live="polite">
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div className="min-w-0">
                <h4 className="text-base font-semibold text-white">{outcome.headline}</h4>
                <p className="mt-1 text-sm leading-relaxed text-white/75">{outcome.detail}</p>
                <p className="mt-3 flex items-start gap-2 font-mono text-[11px] text-white/80">
                  {outcome.recovery === "verify-email" ? (
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  ) : (
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  )}
                  {outcome.clientState}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
