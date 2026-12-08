"use client"

import { useCallback, useMemo, useState } from "react"

export type GateKey = "ssl" | "appCheck" | "email"

export type GateFlags = Record<GateKey, boolean>

export type StageState = "pass" | "fail" | "idle"

export type RecoveryKind = "lockdown" | "attestation" | "verify-email" | "unlock"

export type SecurityStage = {
  id: GateKey
  index: number
  kicker: string
  title: string
  summary: string
  state: StageState
}

export type GateOutcome = {
  recovery: RecoveryKind
  headline: string
  detail: string
  clientState: string
  stages: SecurityStage[]
}

export const DEFAULT_GATES: GateFlags = {
  ssl: true,
  appCheck: true,
  email: true,
}

const STAGE_COPY: Record<GateKey, Omit<SecurityStage, "state" | "index">> = {
  ssl: {
    id: "ssl",
    kicker: "Stage 1",
    title: "Transport Integrity",
    summary: "SSL pinning compares the server certificate public-key hash with pins bundled in the iOS client.",
  },
  appCheck: {
    id: "appCheck",
    kicker: "Stage 2",
    title: "Client Attestation",
    summary: "Firebase App Check must present a genuine DeviceCheck or App Attest token on every Express call.",
  },
  email: {
    id: "email",
    kicker: "Stage 3",
    title: "Email Verification Policy",
    summary: "A verified email is required at the app entry gate before workspace routes unlock.",
  },
}

export function evaluateSecurityGate(gates: GateFlags): GateOutcome {
  const sslState: StageState = gates.ssl ? "pass" : "fail"
  const appState: StageState = !gates.ssl ? "idle" : gates.appCheck ? "pass" : "fail"
  const emailState: StageState = !gates.ssl || !gates.appCheck ? "idle" : gates.email ? "pass" : "fail"

  const stages: SecurityStage[] = [
    { ...STAGE_COPY.ssl, index: 1, state: sslState },
    { ...STAGE_COPY.appCheck, index: 2, state: appState },
    { ...STAGE_COPY.email, index: 3, state: emailState },
  ]

  if (!gates.ssl) {
    return {
      recovery: "lockdown",
      headline: "Pinning failure lockdown",
      detail:
        "The certificate hash does not match a bundled pin. The client treats the channel as hostile and refuses to send a session.",
      clientState: "Transport halted. No API call leaves the device.",
      stages,
    }
  }

  if (!gates.appCheck) {
    return {
      recovery: "attestation",
      headline: "Attestation rejected",
      detail:
        "The TLS channel is intact, but the Express gateway refuses the call. The App Check token is missing or not from a genuine iOS install.",
      clientState: "Request dropped at the gateway. Workspace stays closed.",
      stages,
    }
  }

  if (!gates.email) {
    return {
      recovery: "verify-email",
      headline: "Verification gate redirect",
      detail:
        "Transport and attestation both hold, but the account email is unverified. Core routes stay locked and the client opens the verification gate.",
      clientState: "Authenticated session parked on the verify-email screen.",
      stages,
    }
  }

  return {
    recovery: "unlock",
    headline: "Workspace unlocked",
    detail: "Pinning, App Check, and a verified email all pass. The client is allowed into core app data.",
    clientState: "Entry gate open. Repository calls may proceed.",
    stages,
  }
}

export function useSecurityGateSim(initial: GateFlags = DEFAULT_GATES) {
  const [gates, setGates] = useState<GateFlags>(initial)

  const outcome = useMemo(() => evaluateSecurityGate(gates), [gates])

  const toggle = useCallback((key: GateKey) => {
    setGates((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const setGate = useCallback((key: GateKey, value: boolean) => {
    setGates((prev) => ({ ...prev, [key]: value }))
  }, [])

  const reset = useCallback(() => {
    setGates(DEFAULT_GATES)
  }, [])

  return { gates, outcome, toggle, setGate, reset }
}
