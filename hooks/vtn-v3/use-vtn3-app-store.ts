"use client"

import { useCallback, useMemo, useState } from "react"
import type { VTN3ThemeMode } from "@/lib/vtn-v3-theme"

export type VTN3DockTab = "home" | "notes" | "journal" | "novels"
export type VTN3SubScreen = "settings" | "profile" | "editor" | "sharePreview"
export type VTN3HomeSegment = "recent" | "pinned"

export type VTN3Note = {
  id: string
  title: string
  preview: string
  updatedAt: string
  dateKey: string
  isPinned: boolean
  collectionId: string
}

export type VTN3Collection = {
  id: string
  name: string
}

export const VTN3_COLLECTIONS: VTN3Collection[] = [
  { id: "shopping", name: "Shopping list" },
  { id: "todo", name: "Todo list" },
  { id: "video", name: "Video ideas" },
  { id: "journal", name: "journal" },
]

const SEED_NOTES: VTN3Note[] = [
  {
    id: "note-guardian-margin",
    title: "Margin notes on The Guardian",
    preview: "The harbor chapter wants a shorter opening. Keep the salt and cut the weather.",
    updatedAt: "2026-12-08T16:40:00.000Z",
    dateKey: "2026-12-08",
    isPinned: true,
    collectionId: "journal",
  },
  {
    id: "note-shopping",
    title: "Saturday market",
    preview: "Lemons, sourdough, olive oil, and the dark chocolate Andrew asked for.",
    updatedAt: "2026-12-08T09:15:00.000Z",
    dateKey: "2026-12-08",
    isPinned: true,
    collectionId: "shopping",
  },
  {
    id: "note-todo",
    title: "Ship the dock",
    preview: "Home, notes, create, journal, then the detached novels circle.",
    updatedAt: "2026-12-07T18:05:00.000Z",
    dateKey: "2026-12-07",
    isPinned: false,
    collectionId: "todo",
  },
  {
    id: "note-video",
    title: "Launch film beats",
    preview: "Open on the crimson create button. Cut to a note landing in a collection.",
    updatedAt: "2026-12-06T11:20:00.000Z",
    dateKey: "2026-12-06",
    isPinned: false,
    collectionId: "video",
  },
  {
    id: "note-voice",
    title: "Voice memo, unedited",
    preview: "Talked through the share sheet: public link versus a private email.",
    updatedAt: "2026-12-05T21:10:00.000Z",
    dateKey: "2026-12-05",
    isPinned: false,
    collectionId: "journal",
  },
  {
    id: "note-pinned-todo",
    title: "Before the review",
    preview: "Pin the release notes. Leave the draft list unpinned.",
    updatedAt: "2026-12-04T08:45:00.000Z",
    dateKey: "2026-12-04",
    isPinned: true,
    collectionId: "todo",
  },
]

const TAB_ORDER: VTN3DockTab[] = ["home", "notes", "journal", "novels"]

function sortByUpdated(notes: VTN3Note[]) {
  return [...notes].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export function useVTN3AppStore() {
  const [tab, setTab] = useState<VTN3DockTab>("home")
  const [stack, setStack] = useState<VTN3SubScreen[]>([])
  const [direction, setDirection] = useState<1 | -1>(1)
  const [themeMode, setThemeMode] = useState<VTN3ThemeMode>("light")
  const [isPremium, setPremium] = useState(false)
  const [activeHomeSegment, setActiveHomeSegment] = useState<VTN3HomeSegment>("recent")
  const [notes, setNotes] = useState<VTN3Note[]>(SEED_NOTES)
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(SEED_NOTES[0]?.id ?? null)

  const recentNotes = useMemo(() => sortByUpdated(notes), [notes])
  const pinnedNotes = useMemo(() => recentNotes.filter((note) => note.isPinned), [recentNotes])
  const visibleNotes = activeHomeSegment === "pinned" ? pinnedNotes : recentNotes
  const selectedNote = notes.find((note) => note.id === selectedNoteId) ?? null
  const topScreen = stack[stack.length - 1] ?? null

  const navigateTab = useCallback((next: VTN3DockTab) => {
    setTab((current) => {
      const from = TAB_ORDER.indexOf(current)
      const to = TAB_ORDER.indexOf(next)
      setDirection(to >= from ? 1 : -1)
      return next
    })
    setStack([])
  }, [])

  const pushScreen = useCallback((screen: VTN3SubScreen) => {
    setDirection(1)
    setStack((current) => (current[current.length - 1] === screen ? current : [...current, screen]))
  }, [])

  const popScreen = useCallback(() => {
    setDirection(-1)
    setStack((current) => current.slice(0, -1))
  }, [])

  const togglePinNote = useCallback((id: string) => {
    setNotes((current) =>
      current.map((note) => (note.id === id ? { ...note, isPinned: !note.isPinned } : note)),
    )
  }, [])

  const selectNote = useCallback(
    (id: string) => {
      setSelectedNoteId(id)
      pushScreen("editor")
    },
    [pushScreen],
  )

  const createQuickNote = useCallback(() => {
    const now = new Date()
    const id = `note-${now.getTime()}`
    const dateKey = now.toISOString().slice(0, 10)
    const note: VTN3Note = {
      id,
      title: "Untitled note",
      preview: "A blank page. The editor arrives in the next pass.",
      updatedAt: now.toISOString(),
      dateKey,
      isPinned: false,
      collectionId: "journal",
    }
    setNotes((current) => [note, ...current])
    setSelectedNoteId(id)
    setActiveHomeSegment("recent")
    setDirection(1)
    setStack((current) => [...current, "editor"])
  }, [])

  return {
    tab,
    stack,
    topScreen,
    direction,
    themeMode,
    setThemeMode,
    isPremium,
    setPremium,
    activeHomeSegment,
    setActiveHomeSegment,
    notes,
    collections: VTN3_COLLECTIONS,
    recentNotes,
    pinnedNotes,
    visibleNotes,
    selectedNoteId,
    selectedNote,
    displayName: "Andrew",
    togglePinNote,
    createQuickNote,
    selectNote,
    navigateTab,
    pushScreen,
    popScreen,
  }
}

export type VTN3AppStore = ReturnType<typeof useVTN3AppStore>
