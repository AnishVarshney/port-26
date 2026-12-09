"use client"

import { useEffect, useId, useState } from "react"
import { AnimatePresence, motion, MotionConfig } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { useVTNChapterSpy } from "@/hooks/vtn-v3/use-vtn-chapter-spy"

function pad(value: number) {
  return String(value).padStart(2, "0")
}

export function VTNChapterRail() {
  const spy = useVTNChapterSpy()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerId = useId()
  const total = pad(spy.chapters.length)
  const indexLabel = pad(spy.activeChapter?.index ?? 1)
  const chapterName = spy.activeChapter?.shortLabel ?? "Sprint & Friction"
  const atEnd = spy.activeChapter?.index === spy.chapters.length

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [drawerOpen])

  const surface = spy.inLightStage
    ? "border-[#E4E2DC] bg-[#F6F5F0]/92 text-[#111113] shadow-[0_16px_40px_rgba(17,17,19,0.08)]"
    : "border-white/10 bg-[#070709]/88 text-white shadow-[0_16px_40px_rgba(0,0,0,0.4)]"

  const muted = spy.inLightStage ? "text-[#111113]/55" : "text-white/50"
  const hairline = spy.inLightStage ? "bg-[#E4E2DC]" : "bg-white/10"

  const jump = (id: string) => {
    setDrawerOpen(false)
    spy.scrollToChapter(id)
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {spy.pastHero && (
          <motion.nav
            key="vtn-chapter-rail-desktop"
            aria-label="Case study chapters"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="pointer-events-none fixed top-4 left-1/2 z-40 hidden w-[min(1040px,calc(100vw-2rem))] -translate-x-1/2 lg:block"
          >
            <div className={`pointer-events-auto flex items-center gap-3 rounded-full border px-2 py-1.5 backdrop-blur-xl ${surface}`}>
              <div className="flex items-center gap-1" role="tablist" aria-label="Volumes">
                {spy.volumes.map((volume) => (
                  <VolumeTab
                    key={volume.id}
                    label={volume.tab}
                    isNew={volume.isNew}
                    active={spy.activeVolume === volume.id}
                    light={spy.inLightStage}
                    onSelect={() => jump(volume.firstChapterId)}
                  />
                ))}
              </div>
              <span className={`h-5 w-px shrink-0 ${hairline}`} aria-hidden />
              <div className="flex min-w-0 flex-1 items-center gap-3 pr-1">
                <p className="min-w-0 truncate font-mono text-[11px] tracking-wide">
                  <span className={muted}>{indexLabel} / {total}</span>
                  <span className="px-1.5 text-[#FF2D55]">·</span>
                  {spy.activeChapter?.label ?? "01. Sprint & Friction"}
                </p>
                <div className={`relative h-px w-16 shrink-0 overflow-hidden ${hairline}`} aria-hidden>
                  <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-[#FF2D55]" style={{ scaleX: spy.progress }} />
                </div>
              </div>
              <button
                type="button"
                onClick={spy.scrollToNext}
                disabled={atEnd}
                className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[11px] tracking-wide transition-opacity disabled:cursor-default disabled:opacity-35 ${
                  spy.inLightStage ? "hover:bg-[#111113]/5" : "hover:bg-white/10"
                }`}
              >
                Next Chapter ↓
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {spy.pastHero && (
          <motion.nav
            key="vtn-chapter-rail-mobile"
            aria-label="Case study chapters"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="fixed inset-x-3 bottom-4 z-40 lg:hidden"
          >
            <AnimatePresence>
              {drawerOpen && (
                <motion.div
                  id={drawerId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  className={`mb-2 max-h-[min(62vh,480px)] overflow-y-auto rounded-2xl border p-2 backdrop-blur-xl ${surface}`}
                >
                  {spy.volumes.map((volume) => (
                    <div key={volume.id} className="py-1">
                      <p className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] ${muted}`}>
                        {volume.name.toUpperCase()}
                      </p>
                      {spy.chapters
                        .filter((chapter) => chapter.volume === volume.id)
                        .map((chapter) => {
                          const active = chapter.id === spy.activeChapterId
                          return (
                            <button
                              key={chapter.id}
                              type="button"
                              aria-current={active ? "true" : undefined}
                              onClick={() => jump(chapter.id)}
                              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${
                                active ? "bg-[#FF2D55]/12" : spy.inLightStage ? "hover:bg-[#111113]/5" : "hover:bg-white/10"
                              }`}
                            >
                              <span className="min-w-0 truncate">{chapter.label}</span>
                              {active && <span className="ml-3 shrink-0 font-mono text-[10px] text-[#FF2D55]">NOW</span>}
                            </button>
                          )
                        })}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="button"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              onClick={() => setDrawerOpen((open) => !open)}
              className={`flex w-full items-center gap-3 rounded-full border px-3 py-2.5 text-left backdrop-blur-xl ${surface}`}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-[#FF2D55]" />
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[11px] tracking-wide">
                {indexLabel} / {total} · {chapterName}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${drawerOpen ? "rotate-180" : ""}`} />
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}

function VolumeTab({
  label,
  isNew,
  active,
  light,
  onSelect,
}: {
  label: string
  isNew: boolean
  active: boolean
  light: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`relative whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[11px] tracking-wide ${
        active ? (light ? "text-[#111113]" : "text-white") : light ? "text-[#111113]/55" : "text-white/55"
      }`}
    >
      {active && (
        <motion.span
          layoutId="vtn-volume-indicator"
          className="absolute inset-0 rounded-full bg-[#FF2D55]/15"
          transition={{ type: "spring", stiffness: 480, damping: 36 }}
        />
      )}
      <span className="relative inline-flex items-center gap-1.5">
        {label}
        {isNew && (
          <span className="relative flex h-1.5 w-1.5" aria-label="New">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#FF2D55]" />
          </span>
        )}
      </span>
    </button>
  )
}
