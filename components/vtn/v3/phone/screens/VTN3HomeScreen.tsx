"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronRight, Clock, PenLine, Settings, Zap } from "lucide-react"
import { vtn3Radius, vtn3Spacing, type VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3Note } from "@/hooks/vtn-v3/use-vtn3-app-store"

export function VTN3HomeScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const greeting = greetingForHour(new Date().getHours())
  const recent = store.recentNotes[0]

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-5 pt-1" style={{ display: "flex", flexDirection: "column", gap: vtn3Spacing.l }}>
        <header className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => store.pushScreen("profile")}
            className="h-11 w-11 shrink-0 overflow-hidden rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{ background: palette.secondaryBackground }}
            aria-label="Profile"
          >
            <Avatar />
          </button>
          <button
            type="button"
            onClick={() => store.pushScreen("profile")}
            className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          >
            <p className="truncate text-[12px] font-normal leading-tight" style={{ color: palette.secondaryText }}>
              {greeting}
            </p>
            <p className="truncate text-[22px] font-semibold leading-tight" style={{ color: palette.primaryText }}>
              {store.displayName}
            </p>
          </button>
          <button
            type="button"
            onClick={() => store.pushScreen("settings")}
            aria-label="Settings"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{
              background: palette.mode === "dark"
                ? "linear-gradient(137deg, rgba(50,50,50,0.9), #000)"
                : "linear-gradient(135deg, #EBEBEB, rgba(255,255,255,0.75))",
              boxShadow: "4px 4px 12px rgba(0,0,0,0.06)",
              color: palette.primaryText,
            }}
          >
            <Settings className="h-4 w-4" aria-hidden />
          </button>
        </header>

        {!store.isPremium && (
          <button
            type="button"
            onClick={() => store.setPremium(true)}
            className="flex h-[84px] w-full items-center gap-4 px-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{
              borderRadius: vtn3Radius.premiumBanner,
              background: `linear-gradient(135deg, ${palette.premiumBannerStart}, ${palette.premiumBannerEnd})`,
            }}
          >
            <Zap className="h-8 w-8 shrink-0" style={{ color: palette.premiumBannerTitle }} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold leading-tight" style={{ color: palette.premiumBannerTitle }}>
                Go Premium
              </span>
              <span className="mt-0.5 block text-[13px] font-semibold" style={{ color: palette.premiumBannerSubtitle }}>
                Upgrade your experience
              </span>
            </span>
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{ background: palette.premiumArrowSurface, color: palette.premiumArrowIcon }}
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </span>
          </button>
        )}
      </div>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-5 pb-28">
        <div className="flex flex-col" style={{ gap: vtn3Spacing.l }}>
          <div className="grid grid-cols-2" style={{ gap: vtn3Spacing.m }}>
            <QuickCard
              palette={palette}
              icon={<PenLine className="h-[22px] w-[22px]" aria-hidden />}
              subtitle="Make a"
              title="New Note"
              onClick={store.createQuickNote}
            />
            <QuickCard
              palette={palette}
              icon={<Clock className="h-[22px] w-[22px]" aria-hidden />}
              subtitle="Open the most"
              title="Recent Note"
              onClick={() => recent && store.selectNote(recent.id)}
            />
          </div>

          <ReleaseCard palette={palette} onOpen={() => store.navigateTab("novels")} />

          <SegmentedNotes palette={palette} store={store} />
        </div>
      </div>
    </div>
  )
}

function Avatar() {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#6A6A6A]">A</span>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/vtn/avatar-profile.png"
      alt=""
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  )
}

function QuickCard({
  palette,
  icon,
  subtitle,
  title,
  onClick,
}: {
  palette: VTN3Palette
  icon: ReactNode
  subtitle: string
  title: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="aspect-[173/140] p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{
        borderRadius: vtn3Radius.cardLarge,
        background: palette.secondaryBackground,
        boxShadow: palette.cardShadow,
        color: palette.primaryText,
      }}
    >
      {icon}
      <span className="mt-3 block text-[12px] font-light leading-tight">{subtitle}</span>
      <span className="block text-[18px] font-semibold leading-tight min-[380px]:text-[20px]">{title}</span>
    </button>
  )
}

function ReleaseCard({ palette, onOpen }: { palette: VTN3Palette; onOpen: () => void }) {
  return (
    <div
      className="relative flex aspect-[361/160] overflow-hidden"
      style={{
        borderRadius: vtn3Radius.cardLarge,
        background: palette.secondaryBackground,
        boxShadow: palette.cardShadow,
      }}
    >
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col items-start p-4 text-left">
        <span className="text-[14px] font-semibold" style={{ color: palette.secondaryText }}>
          New Releases
        </span>
        <span className="mt-1 text-[16px] font-semibold" style={{ color: palette.primaryText }}>
          The Guardian
        </span>
        <span className="mt-1 line-clamp-2 max-w-[11rem] text-[10px] leading-snug" style={{ color: palette.secondaryText }}>
          A harbor story about what you keep and what you read aloud.
        </span>
      </button>
      <div className="relative w-[38%] shrink-0" aria-hidden>
        <span className="absolute bottom-3 right-8 h-[78%] w-[46%] rounded-[4px] bg-[#D0D0D0]" />
        <span className="absolute bottom-3 right-5 h-[68%] w-[40%] rounded-[4px] bg-[#B7B7B7]" />
        <span className="absolute bottom-3 right-2 h-[58%] w-[34%] rounded-[4px] bg-[#9A9A9A]" />
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="absolute bottom-3 left-4 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        style={{ background: palette.novelAccent }}
      >
        Read Now
      </button>
    </div>
  )
}

function SegmentedNotes({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const empty = store.activeHomeSegment === "pinned" ? "No pinned notes" : "No recent notes"

  return (
    <div>
      <div
        className="grid h-12 grid-cols-2 gap-1.5 p-1.5"
        style={{ background: palette.controlBackground, borderRadius: vtn3Radius.segmentOuter }}
        role="tablist"
        aria-label="Notes"
      >
        {(
          [
            ["recent", "Recent Notes"],
            ["pinned", "Pinned Notes"],
          ] as const
        ).map(([id, label]) => {
          const selected = store.activeHomeSegment === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => store.setActiveHomeSegment(id)}
              className="relative rounded-[10px] text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
              style={{
                color: palette.primaryText,
                opacity: selected ? 1 : 0.55,
                fontWeight: selected ? 600 : 400,
              }}
            >
              {selected && (
                <motion.span
                  layoutId="vtn3-notes-segment"
                  className="absolute inset-0 rounded-[10px]"
                  style={{ background: palette.secondaryBackground, boxShadow: palette.segmentShadow }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {id === "recent" ? <Clock className="h-3.5 w-3.5" aria-hidden /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                {label}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-col" style={{ gap: vtn3Spacing.s }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {store.visibleNotes.length === 0 ? (
            <p key="empty" className="py-8 text-center text-[15px]" style={{ color: palette.secondaryText }}>
              {empty}
            </p>
          ) : (
            store.visibleNotes.map((note) => (
              <NoteRow key={note.id} note={note} palette={palette} onOpen={() => store.selectNote(note.id)} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function NoteRow({
  note,
  palette,
  onOpen,
}: {
  note: VTN3Note
  palette: VTN3Palette
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{
        borderRadius: vtn3Radius.cardLarge,
        background: palette.secondaryBackground,
        boxShadow: palette.cardShadow,
      }}
    >
      <span className="block truncate text-[16px] font-semibold" style={{ color: palette.primaryText }}>
        {note.title}
      </span>
      <span className="mt-1 line-clamp-2 text-[12px] font-light leading-snug" style={{ color: palette.secondaryText }}>
        {note.preview}
      </span>
    </button>
  )
}

function greetingForHour(hour: number) {
  if (hour < 12) return "Good Morning"
  if (hour < 17) return "Good Afternoon"
  return "Good Evening"
}
