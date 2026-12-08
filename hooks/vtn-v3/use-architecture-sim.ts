"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export type TopologyMode = "legacy" | "unified"

export type LegacyEndpoint = {
  id: string
  name: string
  caller: string
  coldStart: string
  coldMs: number
  note: string
}

export type SimPhase = {
  id: string
  label: string
  detail: string
  elapsed: string
}

export type SimLogLine = {
  id: string
  label: string
  detail: string
  elapsed: string
}

export const LEGACY_ENDPOINTS: LegacyEndpoint[] = [
  {
    id: "authFn",
    name: "authFn",
    caller: "AuthService",
    coldStart: "~820ms",
    coldMs: 820,
    note: "Owns a private copy of JWT checks. Token shape drifts from notesFn.",
  },
  {
    id: "notesFn",
    name: "notesFn",
    caller: "NotesRepository",
    coldStart: "~1.1s",
    coldMs: 1100,
    note: "Parses the full note history on the function instance before responding.",
  },
  {
    id: "aiPromptFn",
    name: "aiPromptFn",
    caller: "AIService",
    coldStart: "~1.2s",
    coldMs: 1200,
    note: "Separate cold start on every prompt. No shared rate-limit budget.",
  },
  {
    id: "shareFn",
    name: "shareFn",
    caller: "ShareService",
    coldStart: "~740ms",
    coldMs: 740,
    note: "Re-implements auth middleware with a different error envelope.",
  },
  {
    id: "usageFn",
    name: "usageFn",
    caller: "UsageTracker",
    coldStart: "~650ms",
    coldMs: 650,
    note: "Fire-and-forget usage pings with their own timeout policy.",
  },
  {
    id: "syncFn",
    name: "syncFn",
    caller: "SyncEngine",
    coldStart: "~980ms",
    coldMs: 980,
    note: "Watch and phone callers hit different revisions of the same payload.",
  },
]

export const UNIFIED_MIDDLEWARE = [
  "Rate Limit",
  "App Check Verification",
  "JWT Auth",
  "Unified Error Envelope",
] as const

const LEGACY_PHASES: SimPhase[] = [
  {
    id: "request",
    label: "Request",
    detail: "A feature service calls its own Cloud Function URL.",
    elapsed: "0ms",
  },
  {
    id: "cold-start",
    label: "Cold Start",
    detail: "The isolated container wakes. Nothing is shared with the other functions.",
    elapsed: "~900ms",
  },
  {
    id: "handler",
    label: "Isolated Handler",
    detail: "Duplicated auth middleware runs inside that function only.",
    elapsed: "~940ms",
  },
  {
    id: "ui",
    label: "UI State",
    detail: "The iOS service maps a one-off payload into view state.",
    elapsed: "~1.0s",
  },
]

const UNIFIED_PHASES: SimPhase[] = [
  {
    id: "request",
    label: "Request",
    detail: "APIClient sends one typed call into the Express gateway.",
    elapsed: "8ms",
  },
  {
    id: "middleware",
    label: "Middleware",
    detail: "Rate limit, App Check, JWT, and the error envelope run once.",
    elapsed: "22ms",
  },
  {
    id: "repository",
    label: "Repository",
    detail: "The route delegates to a single server repository.",
    elapsed: "41ms",
  },
  {
    id: "ui",
    label: "UI State",
    detail: "Warm path returns under 120ms and binds the screen.",
    elapsed: "96ms",
  },
]

function phasesFor(mode: TopologyMode): SimPhase[] {
  return mode === "legacy" ? LEGACY_PHASES : UNIFIED_PHASES
}

export function useArchitectureSim() {
  const [mode, setModeState] = useState<TopologyMode>("legacy")
  const [inspectedId, setInspectedId] = useState<string>(LEGACY_ENDPOINTS[0].id)
  const [phaseIndex, setPhaseIndex] = useState<number | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [log, setLog] = useState<SimLogLine[]>([])
  const timers = useRef<number[]>([])
  const running = useRef(false)

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
  }, [])

  const stop = useCallback(() => {
    clearTimers()
    running.current = false
    setIsSimulating(false)
  }, [clearTimers])

  const setMode = useCallback(
    (next: TopologyMode) => {
      stop()
      setPhaseIndex(null)
      setLog([])
      setModeState(next)
    },
    [stop],
  )

  const phases = useMemo(() => phasesFor(mode), [mode])

  const inspected = useMemo(
    () => LEGACY_ENDPOINTS.find((endpoint) => endpoint.id === inspectedId) ?? LEGACY_ENDPOINTS[0],
    [inspectedId],
  )

  const simulate = useCallback(
    (stepMs = 680) => {
      if (running.current) return
      clearTimers()
      running.current = true
      setIsSimulating(true)
      setLog([])
      setPhaseIndex(null)

      const sequence = phasesFor(mode)

      if (stepMs <= 0) {
        setPhaseIndex(sequence.length - 1)
        setLog(
          sequence.map((phase) => ({
            id: phase.id,
            label: phase.label,
            detail: phase.detail,
            elapsed: phase.elapsed,
          })),
        )
        running.current = false
        setIsSimulating(false)
        return
      }

      sequence.forEach((phase, index) => {
        const timeout = window.setTimeout(() => {
          setPhaseIndex(index)
          setLog((prev) => [
            ...prev,
            {
              id: `${phase.id}-${index}`,
              label: phase.label,
              detail: phase.detail,
              elapsed: phase.elapsed,
            },
          ])
          if (index === sequence.length - 1) {
            running.current = false
            setIsSimulating(false)
          }
        }, index * stepMs)
        timers.current.push(timeout)
      })
    },
    [clearTimers, mode],
  )

  useEffect(() => stop, [stop])

  return {
    mode,
    setMode,
    phases,
    phaseIndex,
    isSimulating,
    log,
    simulate,
    inspected,
    inspectedId,
    setInspectedId,
    middleware: UNIFIED_MIDDLEWARE,
    endpoints: LEGACY_ENDPOINTS,
  }
}
