"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3Note } from "@/hooks/vtn-v3/use-vtn3-app-store"
import type { VTN3JournalCell } from "@/hooks/vtn-v3/use-vtn3-journal"
import { VTN3JournalEmptyState } from "@/components/vtn/v3/phone/screens/VTN3JournalEmptyState"

export function VTN3JournalScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pb-28 pt-1">
      {store.isMonthExpanded ? (
        <MonthCalendar palette={palette} store={store} />
      ) : (
        <WeekStrip palette={palette} store={store} />
      )}
      <h2 className="mb-3 mt-6 text-[16px] font-semibold" style={{ color: palette.primaryText }}>
        On this Day
      </h2>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={store.selectedDate}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
        >
          {store.notesForSelectedDate.length === 0 ? (
            <VTN3JournalEmptyState palette={palette} />
          ) : (
            <div className="flex flex-col gap-2">
              {store.notesForSelectedDate.map((note) => (
                <JournalNoteCard key={note.id} note={note} palette={palette} onOpen={() => store.selectNote(note.id)} />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function WeekStrip({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  return (
    <div>
      <div className="flex h-11 items-center justify-between">
        <h2 className="text-[22px] font-semibold" style={{ color: palette.primaryText }}>
          Daily Journal
        </h2>
        <CircleButton label="Show month" palette={palette} onClick={() => store.setMonthExpanded(true)}>
          <CalendarDays className="h-4 w-4" />
        </CircleButton>
      </div>
      <div className="mt-4 grid h-[88px] grid-cols-7 gap-1">
        {store.weekStrip.map((cell) => (
          <DayCell key={cell.dateKey} cell={cell} palette={palette} store={store} showWeekday />
        ))}
      </div>
    </div>
  )
}

function MonthCalendar({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  return (
    <div>
      <div className="flex h-11 items-center gap-2">
        <CircleButton label="Previous month" palette={palette} onClick={store.goToPreviousMonth}>
          <ChevronLeft className="h-4 w-4" />
        </CircleButton>
        <h2 className="min-w-0 flex-1 truncate text-center text-[22px] font-semibold" style={{ color: palette.primaryText }}>
          {store.monthLabel}
        </h2>
        <CircleButton label="Next month" palette={palette} onClick={store.goToNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </CircleButton>
        <CircleButton label="Close month" palette={palette} onClick={() => store.setMonthExpanded(false)}>
          <X className="h-4 w-4" />
        </CircleButton>
      </div>
      <div className="mt-4 grid grid-cols-7 text-center text-[16px]" style={{ color: palette.secondaryText }}>
        {store.weekdayLabels.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-7 gap-x-1 gap-y-2.5">
        {store.monthGrid.map((cell) => (
          <DayCell key={cell.dateKey} cell={cell} palette={palette} store={store} />
        ))}
      </div>
    </div>
  )
}

function DayCell({
  cell,
  palette,
  store,
  showWeekday,
}: {
  cell: VTN3JournalCell
  palette: VTN3Palette
  store: VTN3AppStore
  showWeekday?: boolean
}) {
  const selected = cell.dateKey === store.selectedDate
  const hasNotes = (store.notesByDateMap[cell.dateKey]?.length ?? 0) > 0
  const muted = showWeekday ? false : !cell.inMonth

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={cell.dateKey}
      onClick={() => store.selectDate(cell.dateKey)}
      className="relative flex h-[72px] flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{ opacity: muted ? 0.35 : 1 }}
    >
      {selected && (
        <motion.span
          layoutId="journal-active-day-pill"
          className="absolute inset-x-0.5 inset-y-0 rounded-full"
          style={{
            background: palette.mode === "dark" ? "#1C1C22" : "#FFFFFF",
            border: palette.mode === "dark" ? "1px solid rgba(255,255,255,0.08)" : "none",
            boxShadow: palette.mode === "dark" ? "none" : "0 4px 12px rgba(0,0,0,0.12)",
          }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        />
      )}
      <span className="relative z-10 flex flex-col items-center">
        {showWeekday && (
          <span className="text-[16px] leading-none" style={{ color: palette.primaryText }}>
            {store.weekdayLabels[cell.weekday]}
          </span>
        )}
        <span className="flex h-2 items-center">
          {hasNotes && (
            <span
              className="h-1 w-1 rounded-full"
              style={{ background: "linear-gradient(140deg, #FF4A0D, #FF0D4A)" }}
            />
          )}
        </span>
        <span className="text-[16px] font-semibold leading-none" style={{ color: palette.primaryText }}>
          {cell.day}
        </span>
      </span>
    </button>
  )
}

function JournalNoteCard({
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
        background: palette.mode === "dark" ? "#18181C" : "#FFFFFF",
        borderRadius: 24,
        boxShadow: palette.cardShadow,
      }}
    >
      <span className="block truncate text-[16px] font-semibold" style={{ color: palette.primaryText }}>
        {note.title}
      </span>
      <span className="mt-1 line-clamp-2 block text-[12px] font-light leading-relaxed" style={{ color: "#9C9C9C" }}>
        {note.preview}
      </span>
    </button>
  )
}

function CircleButton({
  label,
  palette,
  onClick,
  children,
}: {
  label: string
  palette: VTN3Palette
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{
        color: palette.primaryText,
        background: palette.mode === "dark" ? "linear-gradient(160deg, #323232, #000)" : "linear-gradient(160deg, #EBEBEB, #FFFFFF)",
        boxShadow: "4px 4px 12px rgba(0,0,0,0.12)",
      }}
    >
      {children}
    </button>
  )
}
