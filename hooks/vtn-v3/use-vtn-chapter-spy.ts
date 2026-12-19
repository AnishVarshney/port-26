"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useMotionValueEvent, useScroll, useSpring, type MotionValue } from "framer-motion"

export type VTNVolumeId = 1 | 2 | 3

export type VTNChapter = {
  id: string
  index: number
  volume: VTNVolumeId
  label: string
  shortLabel: string
}

export type VTNVolume = {
  id: VTNVolumeId
  tab: string
  name: string
  firstChapterId: string
  isNew: boolean
}

export type VTNRevisionStatus = "latest" | "deprecated" | "stable" | "current"

export type VTNRevision = {
  version: string
  label: string
  status: VTNRevisionStatus
  tech: string
  date: string
}

export const VTN_CHAPTERS: readonly VTNChapter[] = [
  { id: "phase-01", index: 1, volume: 1, label: "01. Sprint & Friction", shortLabel: "Sprint & Friction" },
  { id: "phase-03", index: 2, volume: 1, label: "02. Swift Native Rewrite", shortLabel: "Swift Native Rewrite" },
  { id: "phase-04", index: 3, volume: 1, label: "03. System Orchestration", shortLabel: "System Orchestration" },
  { id: "vol-2", index: 4, volume: 2, label: "04. Backend & Zero-Trust", shortLabel: "Backend & Zero-Trust" },
  { id: "v3-studio", index: 5, volume: 2, label: "05. v3.0 Live App Sandbox", shortLabel: "v3.0 Live App" },
  { id: "deep-systems", index: 6, volume: 2, label: "06. Custom Keyboard & Share ACL", shortLabel: "Keyboard & Share ACL" },
  { id: "novels-ecosystem", index: 7, volume: 3, label: "07. READS: Novel Ecosystem", shortLabel: "READS Novels" },
  { id: "audio-studio", index: 8, volume: 3, label: "08. Phase 09 · Multi-Voice Audio", shortLabel: "Phase 09 Audio" },
]

export const VTN_VOLUMES: readonly VTNVolume[] = [
  { id: 1, tab: "Vol I: 0→1", name: "0→1 Foundation", firstChapterId: "phase-01", isNew: false },
  { id: 2, tab: "Vol II: v3.0 Platform", name: "v3.0 Platform", firstChapterId: "vol-2", isNew: true },
  { id: 3, tab: "Vol III: READS", name: "READS & Audio", firstChapterId: "novels-ecosystem", isNew: true },
]

export const VTN_REVISIONS: readonly VTNRevision[] = [
  {
    version: "v3.0",
    label: "Platform & Audio",
    status: "latest",
    tech: "Express API consolidation, SSL Pinning, Custom Keyboard, Share ACL & Paragraph-Level Audio Studio.",
    date: "2026",
  },
  { version: "v1.0", label: "Hybrid", status: "deprecated", tech: "React Native", date: "Jan 2024" },
  { version: "v2.0", label: "Native", status: "stable", tech: "Swift + UIKit", date: "Jun 2024" },
  { version: "v2.5", label: "Ecosystem", status: "current", tech: "iOS + WatchOS", date: "Dec 2024" },
]

/** Matches `scroll-mt-24` on the chapter anchors. */
export const VTN_CHAPTER_OFFSET = 96

export function useVTNRevisionSelection() {
  const [selectedRevision, setSelectedRevision] = useState(0)
  return { revisions: VTN_REVISIONS, selectedRevision, setSelectedRevision }
}

export function scrollToChapter(id: string) {
  const node = document.getElementById(id)
  if (!node) return
  const top = node.getBoundingClientRect().top + window.scrollY - VTN_CHAPTER_OFFSET
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" })
  const nextHash = `#${id}`
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, "", nextHash)
  }
}

function stageCoversProbe(id: string) {
  const node = document.getElementById(id)
  if (!node) return false
  const rect = node.getBoundingClientRect()
  const probe = window.innerWidth >= 1024 ? 48 : window.innerHeight - 48
  return rect.top < probe && rect.bottom > probe
}

function readLightStage() {
  return stageCoversProbe("novels-ecosystem") || stageCoversProbe("audio-studio")
}

export function useVTNChapterSpy() {
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null)
  const [pastHero, setPastHero] = useState(false)
  const [inLightStage, setInLightStage] = useState(false)
  const flags = useRef({ pastHero: false, inLight: false, chapterId: null as string | null })
  const { scrollY, scrollYProgress } = useScroll()
  const progress: MotionValue<number> = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  })

  const publishFlags = useCallback((y: number) => {
    const nextPast = y > window.innerHeight * 0.62
    const nextLight = readLightStage()
    if (flags.current.pastHero !== nextPast) {
      flags.current.pastHero = nextPast
      setPastHero(nextPast)
    }
    if (flags.current.inLight !== nextLight) {
      flags.current.inLight = nextLight
      setInLightStage(nextLight)
    }
  }, [])

  useMotionValueEvent(scrollY, "change", (y) => {
    publishFlags(y)
  })

  useEffect(() => {
    const ratios = new Map<string, number>()
    const nodes = VTN_CHAPTERS.map((chapter) => document.getElementById(chapter.id)).filter(
      (node): node is HTMLElement => node !== null,
    )
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }
        let bestId: string | null = null
        let bestRatio = 0
        for (const chapter of VTN_CHAPTERS) {
          const ratio = ratios.get(chapter.id) ?? 0
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = chapter.id
          }
        }
        if (!bestId || bestId === flags.current.chapterId) return
        flags.current.chapterId = bestId
        setActiveChapterId(bestId)
      },
      {
        root: null,
        rootMargin: "-12% 0px -48% 0px",
        threshold: [0, 0.12, 0.28, 0.45, 0.7],
      },
    )
    nodes.forEach((node) => observer.observe(node))

    const hash = window.location.hash.slice(1)
    let frames = 0
    let raf = 0
    const settleHash = () => {
      frames += 1
      if (VTN_CHAPTERS.some((chapter) => chapter.id === hash) && frames === 2) {
        scrollToChapter(hash)
      }
      publishFlags(window.scrollY)
      if (frames < 3) raf = window.requestAnimationFrame(settleHash)
    }
    raf = window.requestAnimationFrame(settleHash)
    const onResize = () => publishFlags(window.scrollY)
    window.addEventListener("resize", onResize)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      observer.disconnect()
    }
  }, [publishFlags])

  const activeChapter = useMemo(
    () => VTN_CHAPTERS.find((chapter) => chapter.id === activeChapterId) ?? null,
    [activeChapterId],
  )

  const goToChapter = useCallback((id: string) => {
    if (VTN_CHAPTERS.some((chapter) => chapter.id === id)) {
      flags.current.chapterId = id
      setActiveChapterId(id)
    }
    scrollToChapter(id)
  }, [])

  const scrollToNext = useCallback(() => {
    const index = VTN_CHAPTERS.findIndex((chapter) => chapter.id === flags.current.chapterId)
    const next = VTN_CHAPTERS[index < 0 ? 0 : Math.min(index + 1, VTN_CHAPTERS.length - 1)]
    if (!next || next.id === flags.current.chapterId) return
    goToChapter(next.id)
  }, [goToChapter])

  return {
    chapters: VTN_CHAPTERS,
    volumes: VTN_VOLUMES,
    activeChapterId,
    activeChapter,
    activeVolume: (activeChapter?.volume ?? 1) as VTNVolumeId,
    progress,
    pastHero,
    inLightStage,
    scrollToChapter: goToChapter,
    scrollToNext,
  }
}
