"use client"

import { useCallback, useMemo, useState } from "react"

export type KeyboardEngine = "system" | "custom"

export type PipelineStage = {
  index: string
  title: string
  detail: string
  ms: number | null
}

const LETTERS = ["q", "w", "e", "r", "t", "y"] as const
const SYMBOLS = ["1", "2", "3", "-", "@", "."] as const

const CUSTOM_STAGES: PipelineStage[] = [
  { index: "01", title: "Touch / Key Hit-Test", detail: "custom hit-slop & haptic trigger", ms: 0.2 },
  { index: "02", title: "Modifier State Machine", detail: "shift / capsLock / symbolLayer resolution", ms: 0.1 },
  { index: "03", title: "Direct Text-Buffer Commit", detail: "synchronous state mutation without responder lag", ms: 0.4 },
  { index: "04", title: "Zero-Reflow List/Editor Sync", detail: "locked viewport geometry, 0 layout thrashing", ms: 1.1 },
]

const SYSTEM_STAGES: PipelineStage[] = [
  { index: "01", title: "Touch / Key Hit-Test", detail: "system hit testing after the keyboard window attaches", ms: null },
  { index: "02", title: "Modifier State Machine", detail: "shift state lives in the system keyboard process", ms: null },
  { index: "03", title: "Direct Text-Buffer Commit", detail: "text arrives through the responder chain", ms: null },
  { index: "04", title: "Zero-Reflow List/Editor Sync", detail: "safe-area and accessory bar move the viewport", ms: null },
]

export function useKeyboardPipelineSim() {
  const [engine, setEngine] = useState<KeyboardEngine>("custom")
  const [buffer, setBuffer] = useState("")
  const [shift, setShift] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [symbolLayer, setSymbolLayer] = useState(false)
  const [pressCount, setPressCount] = useState(0)
  const [lastKey, setLastKey] = useState<string | null>(null)

  const stages = engine === "custom" ? CUSTOM_STAGES : SYSTEM_STAGES
  const frameJump = engine === "system" ? (pressCount % 3) * 22 : 0
  const row = symbolLayer ? SYMBOLS : LETTERS

  const applyKey = useCallback((key: string) => {
    setLastKey(key)
    setPressCount((count) => count + 1)

    if (key === "shift") {
      if (shift) {
        setCapsLock((caps) => !caps)
        setShift(false)
      } else {
        setShift(true)
      }
      return
    }
    if (key === "layer") {
      setSymbolLayer((current) => !current)
      return
    }
    if (key === "backspace") {
      setBuffer((current) => current.slice(0, -1))
      return
    }
    if (key === "return") return
    if (key === "space") {
      setBuffer((current) => `${current} `)
      setShift(false)
      return
    }

    setBuffer((current) => {
      const upper = shift || capsLock
      const glyph = symbolLayer ? key : upper ? key.toUpperCase() : key
      return current + glyph
    })
    if (shift) setShift(false)
  }, [capsLock, shift, symbolLayer])

  const totalMs = useMemo(() => stages.reduce((sum, stage) => sum + (stage.ms ?? 0), 0), [stages])

  return {
    engine,
    setEngine,
    buffer,
    shift,
    capsLock,
    symbolLayer,
    pressCount,
    lastKey,
    stages,
    frameJump,
    row,
    totalMs,
    applyKey,
  }
}

export type KeyboardPipelineSim = ReturnType<typeof useKeyboardPipelineSim>
