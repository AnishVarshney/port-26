"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export type EditorMode = "write" | "audio"
export type StudioAppearance = "light" | "dark"
export type ParagraphStatus = "unconfigured" | "params_persisted" | "audio_bound"
export type StudioSheet = "none" | "generation" | "audio-video" | "more"
export type OutputMode = "audio" | "video"
export type NarratorId = "eva" | "leo" | "maya" | "aiden"
export type WalkthroughStep = 0 | 1 | 2 | 3

export type Narrator = {
  id: NarratorId
  name: string
  tag: string
  mesh: readonly [string, string, string]
  pastel: string
  ink: string
  pitch: number
  rate: number
}

export type AudioParameter = {
  id: string
  key: string
  value: string
}

export type StudioParagraph = {
  id: string
  text: string
  status: ParagraphStatus
  narratorId: NarratorId | null
  parameters: AudioParameter[]
  direction: string
  duration: number
}

export type TimelineSegment = {
  id: string
  start: number
  end: number
  narratorId: NarratorId
}

export type GenerationDraft = {
  paragraphId: string
  narratorId: NarratorId
  parameters: AudioParameter[]
  direction: string
}

export const NARRATORS: readonly Narrator[] = [
  {
    id: "eva",
    name: "Eva",
    tag: "Calm & Soothing",
    mesh: ["#8D94EA", "#A779E1", "#DC7E9F"],
    pastel: "#E4E0FB",
    ink: "#3C3480",
    pitch: 1.15,
    rate: 0.92,
  },
  {
    id: "leo",
    name: "Leo",
    tag: "Deep & Resonant",
    mesh: ["#172776", "#5B6EBE", "#779AD8"],
    pastel: "#D7E4F8",
    ink: "#1A2E66",
    pitch: 0.72,
    rate: 0.88,
  },
  {
    id: "maya",
    name: "Maya",
    tag: "Warm & Expressive",
    mesh: ["#DA6C4A", "#B5443D", "#7B315C"],
    pastel: "#F8D8CC",
    ink: "#6A2E28",
    pitch: 1.05,
    rate: 1,
  },
  {
    id: "aiden",
    name: "Aiden",
    tag: "Crisp & Cinematic",
    mesh: ["#16275D", "#204A96", "#4B89B2"],
    pastel: "#D5F0E4",
    ink: "#1C4A3A",
    pitch: 0.96,
    rate: 1.06,
  },
]

export const DIRECTION_WORD_LIMIT = 500
export const CHAPTER_TITLE = "Legend of Chronos"
export const STORY_TITLE = "The Day Time Forgot"

const TICK_SECONDS = 0.1

export function narratorById(id: NarratorId | null | undefined) {
  return NARRATORS.find((narrator) => narrator.id === id) ?? null
}

export function wordCount(text: string) {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function formatClock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(whole / 60)
  const remain = whole % 60
  return `${String(minutes).padStart(2, "0")}:${String(remain).padStart(2, "0")}`
}

export function buildTimeline(paragraphs: readonly StudioParagraph[]) {
  let cursor = 0
  const segments: TimelineSegment[] = []
  for (const paragraph of paragraphs) {
    if (paragraph.status !== "audio_bound" || !paragraph.narratorId || paragraph.duration <= 0) continue
    const start = cursor
    const end = cursor + paragraph.duration
    segments.push({ id: paragraph.id, start, end, narratorId: paragraph.narratorId })
    cursor = end
  }
  return { segments, duration: cursor }
}

export function segmentAt(segments: readonly TimelineSegment[], time: number) {
  if (segments.length === 0) return null
  const hit = segments.find((segment) => time >= segment.start && time < segment.end)
  if (hit) return hit
  const last = segments[segments.length - 1]
  return time >= last.end ? last : segments[0]
}

function paceMultiplier(parameters: readonly AudioParameter[]) {
  const pace = parameters.find((row) => row.key.trim().toLowerCase() === "pace")?.value.toLowerCase() ?? ""
  if (pace.includes("slow")) return 0.82
  if (pace.includes("fast") || pace.includes("brisk")) return 1.16
  return 1
}

function spokenDuration(text: string, parameters: readonly AudioParameter[]) {
  const words = Math.max(8, wordCount(text))
  return Math.max(12, Math.round(words / (2.3 * paceMultiplier(parameters))))
}

function createSeed(): StudioParagraph[] {
  return [
    {
      id: "p1",
      text: "The clocks along the harbor stopped together, as if the city had agreed to forget the hour.",
      status: "audio_bound",
      narratorId: "eva",
      parameters: [
        { id: "p1-mood", key: "Mood", value: "Calm" },
        { id: "p1-pace", key: "Pace", value: "Slow" },
      ],
      direction: "Keep the opening hushed, almost private.",
      duration: 168,
    },
    {
      id: "p2",
      text: "Maya found her own footprints still warm in the sand, leading toward a door that had not been there at dawn.",
      status: "params_persisted",
      narratorId: "leo",
      parameters: [
        { id: "p2-mood", key: "Mood", value: "Mysterious" },
        { id: "p2-pace", key: "Pace", value: "Slow" },
      ],
      direction: "Read this like a warning, not a bedtime story.",
      duration: 0,
    },
    {
      id: "p3",
      text: "Inside, the air smelled of rain and old paper. A single lamp burned over a table set for someone who never arrived.",
      status: "unconfigured",
      narratorId: null,
      parameters: [],
      direction: "",
      duration: 0,
    },
    {
      id: "p4",
      text: "She spoke her name, and the lamp answered in a voice she had not used since childhood.",
      status: "audio_bound",
      narratorId: "maya",
      parameters: [
        { id: "p4-mood", key: "Mood", value: "Warm" },
        { id: "p4-pace", key: "Pace", value: "Measured" },
      ],
      direction: "Let the reply feel close, then pull back.",
      duration: 151,
    },
    {
      id: "p5",
      text: "The tide reversed. Boats lifted, then settled, unsure which way the morning intended to go.",
      status: "params_persisted",
      narratorId: "aiden",
      parameters: [
        { id: "p5-mood", key: "Mood", value: "Cinematic" },
        { id: "p5-pace", key: "Pace", value: "Brisk" },
      ],
      direction: "Hold the image of the boats before the turn.",
      duration: 0,
    },
    {
      id: "p6",
      text: "By the time the clocks remembered how to tick, the door was only a line of salt on the stones.",
      status: "unconfigured",
      narratorId: null,
      parameters: [],
      direction: "",
      duration: 0,
    },
  ]
}

function draftFrom(paragraph: StudioParagraph, seq: { n: number }): GenerationDraft {
  const parameters = paragraph.parameters.length
    ? paragraph.parameters.map((row) => ({ ...row }))
    : [
        { id: `draft-${seq.n++}`, key: "Mood", value: "Mysterious" },
        { id: `draft-${seq.n++}`, key: "Pace", value: "Slow" },
      ]
  return {
    paragraphId: paragraph.id,
    narratorId: paragraph.narratorId ?? "eva",
    parameters,
    direction: paragraph.direction,
  }
}

export function useVTN3AudioStudio() {
  const [appearance, setAppearance] = useState<StudioAppearance>("light")
  const [mode, setMode] = useState<EditorMode>("write")
  const [paragraphs, setParagraphs] = useState<StudioParagraph[]>(createSeed)
  const [activeParagraphId, setActiveParagraphId] = useState("p1")
  const [sheet, setSheet] = useState<StudioSheet>("none")
  const [draft, setDraft] = useState<GenerationDraft | null>(null)
  const [outputMode, setOutputMode] = useState<OutputMode>("audio")
  const [notice, setNotice] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [synthesisProgress, setSynthesisProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(50)
  const [walkthrough, setWalkthrough] = useState<WalkthroughStep>(0)
  const seq = useRef({ n: 20 })
  const paragraphsRef = useRef(paragraphs)
  const timeRef = useRef(50)
  const timerRef = useRef<number | null>(null)
  const speakingRef = useRef<string | null>(null)
  const playingRef = useRef(false)
  const noticeTimer = useRef<number | null>(null)

  useEffect(() => {
    paragraphsRef.current = paragraphs
  }, [paragraphs])

  const timeline = useMemo(() => buildTimeline(paragraphs), [paragraphs])

  const stopClock = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const stopSpeech = useCallback(() => {
    speakingRef.current = null
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
  }, [])

  const flash = useCallback((message: string) => {
    setNotice(message)
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2400)
  }, [])

  const speakSegment = useCallback((segmentId: string) => {
    speakingRef.current = segmentId
    const paragraph = paragraphsRef.current.find((item) => item.id === segmentId)
    const narrator = narratorById(paragraph?.narratorId)
    if (!paragraph || !narrator || typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(paragraph.text)
    utterance.pitch = narrator.pitch
    utterance.rate = Math.min(1.6, narrator.rate * paceMultiplier(paragraph.parameters))
    utterance.onerror = () => {
      speakingRef.current = segmentId
    }
    window.speechSynthesis.speak(utterance)
  }, [])

  const pause = useCallback(() => {
    playingRef.current = false
    setIsPlaying(false)
    stopClock()
    stopSpeech()
  }, [stopClock, stopSpeech])

  const startClock = useCallback(() => {
    stopClock()
    timerRef.current = window.setInterval(() => {
      const nextTimeline = buildTimeline(paragraphsRef.current)
      if (nextTimeline.duration <= 0) {
        pause()
        return
      }
      const next = Math.min(nextTimeline.duration, timeRef.current + TICK_SECONDS)
      timeRef.current = next
      setCurrentTime(next)
      const segment = segmentAt(nextTimeline.segments, Math.min(next, nextTimeline.duration - 0.001))
      if (segment && segment.id !== speakingRef.current && next < nextTimeline.duration) {
        setActiveParagraphId(segment.id)
        speakSegment(segment.id)
      }
      if (next >= nextTimeline.duration) pause()
    }, TICK_SECONDS * 1000)
  }, [pause, speakSegment, stopClock])

  const playFrom = useCallback((time: number) => {
    const nextTimeline = buildTimeline(paragraphsRef.current)
    if (nextTimeline.duration <= 0) {
      flash("Generate a paragraph before playback.")
      return
    }
    const clamped = Math.min(Math.max(0, time), Math.max(0, nextTimeline.duration - 0.05))
    timeRef.current = clamped
    setCurrentTime(clamped)
    const segment = segmentAt(nextTimeline.segments, clamped)
    if (!segment) return
    setActiveParagraphId(segment.id)
    setMode("audio")
    setSheet("none")
    playingRef.current = true
    setIsPlaying(true)
    speakSegment(segment.id)
    startClock()
  }, [flash, speakSegment, startClock])

  const togglePlayback = useCallback(() => {
    if (playingRef.current) {
      pause()
      return
    }
    playFrom(timeRef.current >= timeline.duration ? 0 : timeRef.current)
  }, [pause, playFrom, timeline.duration])

  const seekTo = useCallback((time: number) => {
    const nextTimeline = buildTimeline(paragraphsRef.current)
    const clamped = Math.min(Math.max(0, time), nextTimeline.duration)
    timeRef.current = clamped
    setCurrentTime(clamped)
    const segment = segmentAt(nextTimeline.segments, Math.min(clamped, Math.max(0, nextTimeline.duration - 0.001)))
    if (segment) setActiveParagraphId(segment.id)
    if (playingRef.current && segment) speakSegment(segment.id)
  }, [speakSegment])

  const seekBy = useCallback((delta: number) => {
    seekTo(timeRef.current + delta)
  }, [seekTo])

  const seekToParagraph = useCallback((id: string) => {
    const nextTimeline = buildTimeline(paragraphsRef.current)
    const segment = nextTimeline.segments.find((item) => item.id === id)
    if (!segment) return
    playFrom(segment.start)
  }, [playFrom])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [])

  const openParagraph = useCallback((id: string) => {
    const paragraph = paragraphsRef.current.find((item) => item.id === id)
    if (!paragraph) return
    setActiveParagraphId(id)
    setWalkthrough(0)
    if (paragraph.status === "audio_bound") {
      seekToParagraph(id)
      return
    }
    pause()
    setMode("audio")
    setDraft(draftFrom(paragraph, seq.current))
    setSheet("generation")
  }, [pause, seekToParagraph])

  const closeSheet = useCallback(() => setSheet("none"), [])

  const selectNarrator = useCallback((id: NarratorId) => {
    setDraft((current) => (current ? { ...current, narratorId: id } : current))
  }, [])

  const updateParameter = useCallback((parameterId: string, field: "key" | "value", value: string) => {
    setDraft((current) => {
      if (!current) return current
      return {
        ...current,
        parameters: current.parameters.map((row) => (row.id === parameterId ? { ...row, [field]: value } : row)),
      }
    })
  }, [])

  const addParameter = useCallback(() => {
    const id = `param-${seq.current.n++}`
    setDraft((current) => {
      if (!current) return current
      return { ...current, parameters: [...current.parameters, { id, key: "", value: "" }] }
    })
  }, [])

  const removeParameter = useCallback((parameterId: string) => {
    setDraft((current) => {
      if (!current) return current
      return { ...current, parameters: current.parameters.filter((row) => row.id !== parameterId) }
    })
  }, [])

  const updateDirection = useCallback((direction: string) => {
    const words = wordCount(direction)
    if (words > DIRECTION_WORD_LIMIT) return
    setDraft((current) => (current ? { ...current, direction } : current))
  }, [])

  const commitDraft = useCallback((bindAudio: boolean) => {
    if (!draft) return
    if (wordCount(draft.direction) > DIRECTION_WORD_LIMIT) return
    const apply = (status: ParagraphStatus, duration: number) => {
      setParagraphs((current) => {
        const next = current.map((paragraph) => {
          if (paragraph.id !== draft.paragraphId) return paragraph
          return {
            ...paragraph,
            status,
            narratorId: draft.narratorId,
            parameters: draft.parameters.map((row) => ({ ...row })),
            direction: draft.direction,
            duration,
          }
        })
        paragraphsRef.current = next
        return next
      })
      setActiveParagraphId(draft.paragraphId)
    }
    if (!bindAudio) {
      apply("params_persisted", 0)
      setSheet("none")
      flash("Parameters kept on this paragraph.")
      return
    }
    setIsSynthesizing(true)
    setSynthesisProgress(0.08)
    const started = window.setInterval(() => {
      setSynthesisProgress((value) => Math.min(1, value + 0.08))
    }, 90)
    window.setTimeout(() => {
      window.clearInterval(started)
      const source = paragraphsRef.current.find((item) => item.id === draft.paragraphId)
      const duration = spokenDuration(source?.text ?? "", draft.parameters)
      apply("audio_bound", duration)
      setSynthesisProgress(1)
      setIsSynthesizing(false)
      setSheet("none")
      window.setTimeout(() => {
        const next = buildTimeline(paragraphsRef.current)
        const segment = next.segments.find((item) => item.id === draft.paragraphId)
        if (segment) playFrom(segment.start)
      }, 40)
    }, 1200)
  }, [draft, flash, playFrom])

  const generateActive = useCallback(() => {
    const paragraph = paragraphsRef.current.find((item) => item.id === activeParagraphId)
    if (!paragraph) return
    if (paragraph.status === "unconfigured" || !paragraph.narratorId) {
      openParagraph(paragraph.id)
      return
    }
    const synthetic: GenerationDraft = {
      paragraphId: paragraph.id,
      narratorId: paragraph.narratorId,
      parameters: paragraph.parameters.map((row) => ({ ...row })),
      direction: paragraph.direction,
    }
    setDraft(synthetic)
    setMode("audio")
    setSheet("none")
    setIsSynthesizing(true)
    setSynthesisProgress(0.08)
    const started = window.setInterval(() => {
      setSynthesisProgress((value) => Math.min(1, value + 0.08))
    }, 90)
    window.setTimeout(() => {
      window.clearInterval(started)
      const duration = spokenDuration(paragraph.text, synthetic.parameters)
      setParagraphs((current) => {
        const next = current.map((item) => (
          item.id === paragraph.id ? { ...item, status: "audio_bound" as const, duration, narratorId: synthetic.narratorId } : item
        ))
        paragraphsRef.current = next
        return next
      })
      setIsSynthesizing(false)
      setSynthesisProgress(1)
      window.setTimeout(() => {
        const next = buildTimeline(paragraphsRef.current)
        const segment = next.segments.find((item) => item.id === paragraph.id)
        if (segment) playFrom(segment.start)
      }, 40)
    }, 1200)
  }, [activeParagraphId, openParagraph, playFrom])

  const shareAudio = useCallback(async () => {
    const script = paragraphsRef.current.map((paragraph) => paragraph.text).join(" ")
    const payload = `${CHAPTER_TITLE}. ${script}`
    try {
      if (navigator.share) {
        await navigator.share({ title: CHAPTER_TITLE, text: payload })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(payload)
      }
      flash("Share sheet ready for this chapter.")
    } catch {
      flash("Share sheet ready for this chapter.")
    }
    setSheet("none")
  }, [flash])

  const downloadAudio = useCallback(() => {
    flash("Download prepared for this chapter.")
    setSheet("none")
  }, [flash])

  const resetDemo = useCallback(() => {
    pause()
    setParagraphs(createSeed())
    setActiveParagraphId("p1")
    setMode("write")
    setSheet("none")
    setDraft(null)
    setOutputMode("audio")
    setCurrentTime(50)
    timeRef.current = 50
    setWalkthrough(0)
    setIsSynthesizing(false)
    setSynthesisProgress(0)
    flash("Demo reset.")
  }, [flash, pause])

  const enterAudio = useCallback(() => {
    pause()
    setMode("audio")
    setSheet("none")
  }, [pause])

  const enterWrite = useCallback(() => {
    pause()
    setMode("write")
    setSheet("none")
  }, [pause])

  const back = useCallback(() => {
    if (sheet !== "none") {
      setSheet("none")
      return
    }
    if (mode === "audio") {
      enterWrite()
      return
    }
    resetDemo()
  }, [enterWrite, mode, resetDemo, sheet])

  const runWalkthrough = useCallback((step: WalkthroughStep) => {
    setWalkthrough(step)
    if (step === 1) {
      pause()
      setMode("audio")
      const target = paragraphsRef.current.find((item) => item.status === "unconfigured")
      if (!target) return
      setActiveParagraphId(target.id)
      setDraft(draftFrom(target, seq.current))
      setSheet("generation")
      return
    }
    if (step === 2) {
      pause()
      setMode("audio")
      const target = paragraphsRef.current.find((item) => item.status === "params_persisted")
      if (!target) return
      setActiveParagraphId(target.id)
      setDraft(draftFrom(target, seq.current))
      setSheet("generation")
      return
    }
    if (step === 3) {
      setSheet("none")
      const bound = buildTimeline(paragraphsRef.current).segments[0]
      if (bound) playFrom(bound.start)
    }
  }, [pause, playFrom])

  const activeParagraph = paragraphs.find((paragraph) => paragraph.id === activeParagraphId) ?? paragraphs[0]
  const activeSegment = segmentAt(timeline.segments, Math.min(currentTime, Math.max(0, timeline.duration - 0.001)))
  const activeNarrator = narratorById(
    sheet === "generation" ? draft?.narratorId : activeParagraph?.narratorId,
  ) ?? narratorById(activeSegment?.narratorId) ?? NARRATORS[0]

  return {
    appearance,
    setAppearance,
    mode,
    paragraphs,
    activeParagraph,
    activeParagraphId,
    sheet,
    draft,
    outputMode,
    setOutputMode,
    notice,
    isPlaying,
    isSynthesizing,
    synthesisProgress,
    currentTime,
    timeline,
    activeSegment,
    activeNarrator,
    walkthrough,
    enterAudio,
    enterWrite,
    back,
    openParagraph,
    closeSheet,
    selectNarrator,
    updateParameter,
    addParameter,
    removeParameter,
    updateDirection,
    setParameters: () => commitDraft(false),
    generateAudio: () => commitDraft(true),
    generateActive,
    togglePlayback,
    seekBy,
    seekTo,
    seekToParagraph,
    openAudioVideo: () => setSheet("audio-video"),
    openMore: () => setSheet("more"),
    shareAudio,
    downloadAudio,
    resetDemo,
    runWalkthrough,
  }
}

export function studioTone(appearance: StudioAppearance) {
  const dark = appearance === "dark"
  return {
    dark,
    bg: dark ? "#0D0D0D" : "#F9F9F9",
    card: dark ? "#18181C" : "#FFFFFF",
    text: dark ? "#FFFFFF" : "#111113",
    muted: dark ? "#9C9C9C" : "#6A6A6A",
    line: dark ? "rgba(255,255,255,0.1)" : "#E4E2DC",
    dock: dark ? "#18181C" : "#FFFFFF",
  }
}

export type StudioTone = ReturnType<typeof studioTone>
export type AudioStudio = ReturnType<typeof useVTN3AudioStudio>
