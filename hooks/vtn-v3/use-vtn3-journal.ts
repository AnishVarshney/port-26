"use client"

import { useMemo, useState } from "react"
import type { VTN3Note } from "@/hooks/vtn-v3/use-vtn3-app-store"

export type VTN3VisibleMonth = { year: number; month: number }

export type VTN3JournalCell = {
  dateKey: string
  day: number
  weekday: number
  inMonth: boolean
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const

export function formatDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(dateKey: string, days: number) {
  const date = parseDateKey(dateKey)
  date.setDate(date.getDate() + days)
  return formatDateKey(date)
}

export function mondayOfWeek(dateKey: string) {
  const date = parseDateKey(dateKey)
  const offset = date.getDay() === 0 ? 6 : date.getDay() - 1
  return addDays(dateKey, -offset)
}

export function buildWeekStrip(selectedDate: string): VTN3JournalCell[] {
  const monday = mondayOfWeek(selectedDate)
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDays(monday, index)
    const date = parseDateKey(dateKey)
    return { dateKey, day: date.getDate(), weekday: index, inMonth: true }
  })
}

export function buildMonthGrid(year: number, month: number): VTN3JournalCell[] {
  const first = new Date(year, month - 1, 1)
  const offset = first.getDay() === 0 ? 6 : first.getDay() - 1
  const daysInMonth = new Date(year, month, 0).getDate()
  const total = offset + daysInMonth > 35 ? 42 : 35
  const start = new Date(year, month - 1, 1 - offset)
  return Array.from({ length: total }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return {
      dateKey: formatDateKey(date),
      day: date.getDate(),
      weekday: index % 7,
      inMonth: date.getMonth() === month - 1,
    }
  })
}

export function indexNotesByDate(notes: VTN3Note[]) {
  const map: Record<string, VTN3Note[]> = {}
  for (const note of notes) {
    const bucket = map[note.dateKey]
    if (bucket) bucket.push(note)
    else map[note.dateKey] = [note]
  }
  return map
}

export function useVTN3Journal(notes: VTN3Note[]) {
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()))
  const [visibleMonth, setVisibleMonth] = useState<VTN3VisibleMonth>(() => {
    const date = new Date()
    return { year: date.getFullYear(), month: date.getMonth() + 1 }
  })
  const [isMonthExpanded, setMonthExpanded] = useState(false)

  const notesByDateMap = useMemo(() => indexNotesByDate(notes), [notes])
  const weekStrip = useMemo(() => buildWeekStrip(selectedDate), [selectedDate])
  const monthGrid = useMemo(
    () => buildMonthGrid(visibleMonth.year, visibleMonth.month),
    [visibleMonth.year, visibleMonth.month],
  )
  const notesForSelectedDate = notesByDateMap[selectedDate] ?? []

  const selectDate = (dateKey: string) => {
    setSelectedDate(dateKey)
    const date = parseDateKey(dateKey)
    const next = { year: date.getFullYear(), month: date.getMonth() + 1 }
    setVisibleMonth((current) =>
      current.year === next.year && current.month === next.month ? current : next,
    )
  }

  const shiftMonth = (delta: number) => {
    setVisibleMonth((current) => {
      const date = new Date(current.year, current.month - 1 + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() + 1 }
    })
  }

  return {
    selectedDate,
    visibleMonth,
    isMonthExpanded,
    notesByDateMap,
    weekStrip,
    monthGrid,
    notesForSelectedDate,
    weekdayLabels: WEEKDAYS,
    selectDate,
    goToPreviousMonth: () => shiftMonth(-1),
    goToNextMonth: () => shiftMonth(1),
    toggleMonthExpanded: () => setMonthExpanded((current) => !current),
    setMonthExpanded,
    monthLabel: parseDateKey(`${visibleMonth.year}-${String(visibleMonth.month).padStart(2, "0")}-01`).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }).replace(" ", ", "),
  }
}
