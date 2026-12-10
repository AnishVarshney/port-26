"use client"

import { useCallback, useMemo, useState } from "react"
import type { VTN3ThemeMode } from "@/lib/vtn-v3-theme"
import { formatDateKey, useVTN3Journal } from "@/hooks/vtn-v3/use-vtn3-journal"
import { useVTN3ShareFlow } from "@/hooks/vtn-v3/use-vtn3-share-flow"

export type VTN3DockTab = "home" | "notes" | "journal" | "novels"
export type VTN3SubScreen = "settings" | "profile" | "editor" | "sharePreview" | "sharedNote"
export type VTN3HomeSegment = "recent" | "pinned"
export type VTN3NotesSegment = "notes" | "collections"
export type VTN3SortBy = "dateEdited" | "name"
export type VTN3SortOrder = "asc" | "desc"
export type VTN3KeyboardMode = "letters" | "symbols"
export type VTN3KeyboardGlyphs = "numbers" | "punctuation"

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
    dateKey: "2026-12-10",
    isPinned: false,
    collectionId: "journal",
  },
  {
    id: "note-pinned-todo",
    title: "Before the review",
    preview: "Pin the release notes. Leave the draft list unpinned.",
    updatedAt: "2026-12-04T08:45:00.000Z",
    dateKey: "2026-12-08",
    isPinned: true,
    collectionId: "todo",
  },
]

const TAB_ORDER: VTN3DockTab[] = ["home", "notes", "journal", "novels"]

function sortByUpdated(notes: VTN3Note[]) {
  return [...notes].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export function selectNotesList(
  notes: VTN3Note[],
  options: {
    collectionId: string | null
    searchActive: boolean
    query: string
    sortBy: VTN3SortBy
    sortOrder: VTN3SortOrder
  },
): VTN3Note[] {
  if (options.searchActive && options.query.trim() === "") return []

  let list = notes
  if (options.collectionId) {
    list = list.filter((note) => note.collectionId === options.collectionId)
  }
  const query = options.query.trim().toLocaleLowerCase()
  if (options.searchActive && query) {
    list = list.filter(
      (note) =>
        note.title.toLocaleLowerCase().includes(query) || note.preview.toLocaleLowerCase().includes(query),
    )
  }

  const direction = options.sortOrder === "asc" ? 1 : -1
  return [...list].sort((a, b) => {
    if (options.sortBy === "name") {
      return a.title.localeCompare(b.title, undefined, { sensitivity: "base" }) * direction
    }
    if (a.updatedAt === b.updatedAt) return a.id.localeCompare(b.id)
    return a.updatedAt < b.updatedAt ? -direction : direction
  })
}

function applyKey(query: string, key: string, shift: boolean): { query: string; shift: boolean } {
  if (key === "shift") return { query, shift: !shift }
  if (key === "backspace") return { query: query.slice(0, -1), shift }
  if (key === "space") return { query: `${query} `, shift: false }
  if (key === "return") return { query, shift: false }
  const character = shift ? key.toLocaleUpperCase() : key
  return { query: query + character, shift: false }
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
  const [notesSegment, setNotesSegment] = useState<VTN3NotesSegment>("notes")
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<VTN3SortBy>("dateEdited")
  const [sortOrder, setSortOrder] = useState<VTN3SortOrder>("desc")
  const [isSortOpen, setSortOpen] = useState(false)
  const [menuNoteId, setMenuNoteId] = useState<string | null>(null)
  const [renameNoteId, setRenameNoteId] = useState<string | null>(null)
  const [collectionPickerNoteId, setCollectionPickerNoteId] = useState<string | null>(null)
  const [isNotesSearchActive, setNotesSearchActive] = useState(false)
  const [notesSearchQuery, setNotesSearchQuery] = useState("")
  const [keyboardShift, setKeyboardShift] = useState(false)
  const [keyboardMode, setKeyboardMode] = useState<VTN3KeyboardMode>("letters")
  const [keyboardGlyphs, setKeyboardGlyphs] = useState<VTN3KeyboardGlyphs>("numbers")
  const [activeShareNoteId, setActiveShareNoteId] = useState<string | null>(null)
  const journal = useVTN3Journal(notes)
  const share = useVTN3ShareFlow()
  const [selectedAiModel, setSelectedAiModel] = useState("GPT-4o")
  const [speechLanguage, setSpeechLanguage] = useState("English")
  const [appLanguage] = useState("English")
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [userProfile, setUserProfile] = useState({
    name: "Anish",
    email: "anishvarshney912@gmail.com",
    isSignedIn: true,
  })

  const recentNotes = useMemo(() => sortByUpdated(notes), [notes])
  const pinnedNotes = useMemo(() => recentNotes.filter((note) => note.isPinned), [recentNotes])
  const visibleNotes = activeHomeSegment === "pinned" ? pinnedNotes : recentNotes
  const notesVisible = useMemo(
    () =>
      selectNotesList(notes, {
        collectionId: selectedCollectionId,
        searchActive: isNotesSearchActive,
        query: notesSearchQuery,
        sortBy,
        sortOrder,
      }),
    [notes, selectedCollectionId, isNotesSearchActive, notesSearchQuery, sortBy, sortOrder],
  )
  const selectedCollection = VTN3_COLLECTIONS.find((collection) => collection.id === selectedCollectionId) ?? null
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
    setSortOpen(false)
    setMenuNoteId(null)
    setRenameNoteId(null)
    setCollectionPickerNoteId(null)
    setNotesSearchActive(false)
    setNotesSearchQuery("")
    setKeyboardShift(false)
    setKeyboardMode("letters")
    setSelectedCollectionId(null)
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

  const closeNoteChrome = useCallback(() => {
    setSortOpen(false)
    setMenuNoteId(null)
    setRenameNoteId(null)
    setCollectionPickerNoteId(null)
  }, [])

  const renameNote = useCallback((id: string, newTitle: string) => {
    const title = newTitle.trim()
    if (!title) return
    setNotes((current) =>
      current.map((note) =>
        note.id === id ? { ...note, title, updatedAt: new Date().toISOString() } : note,
      ),
    )
    setRenameNoteId(null)
    setMenuNoteId(null)
  }, [])

  const assignNoteToCollection = useCallback((noteId: string, collectionId: string) => {
    setNotes((current) =>
      current.map((note) => (note.id === noteId ? { ...note, collectionId } : note)),
    )
    setCollectionPickerNoteId(null)
    setMenuNoteId(null)
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((current) => current.filter((note) => note.id !== id))
    setSelectedNoteId((current) => (current === id ? null : current))
    setMenuNoteId(null)
    setRenameNoteId(null)
    setCollectionPickerNoteId(null)
    setActiveShareNoteId((current) => (current === id ? null : current))
  }, [])

  const openShareForNote = useCallback(
    (noteId: string) => {
      setActiveShareNoteId(noteId)
      setSelectedNoteId(noteId)
      setMenuNoteId(null)
      setSortOpen(false)
      pushScreen("sharePreview")
    },
    [pushScreen],
  )

  const openSharedPreview = useCallback(() => {
    pushScreen("sharedNote")
  }, [pushScreen])

  const openSettings = useCallback(() => {
    setDirection(1)
    setTab("home")
    setStack(["settings"])
  }, [])

  const updateDisplayName = useCallback((name: string) => {
    setUserProfile((current) => ({ ...current, name }))
  }, [])

  const signOut = useCallback(() => {
    setUserProfile((current) => ({ ...current, isSignedIn: false }))
  }, [])

  const signIn = useCallback(() => {
    setUserProfile({ name: "Anish", email: "anishvarshney912@gmail.com", isSignedIn: true })
  }, [])

  const openCollection = useCallback((collectionId: string) => {
    setSelectedCollectionId(collectionId)
    setNotesSegment("notes")
    setMenuNoteId(null)
    setSortOpen(false)
  }, [])

  const closeCollection = useCallback(() => {
    setSelectedCollectionId(null)
    setNotesSegment("collections")
    setMenuNoteId(null)
  }, [])

  const beginNotesSearch = useCallback(() => {
    closeNoteChrome()
    setNotesSearchActive(true)
    setKeyboardMode("letters")
    setKeyboardGlyphs("numbers")
    setKeyboardShift(false)
  }, [closeNoteChrome])

  const endNotesSearch = useCallback(() => {
    setNotesSearchActive(false)
    setNotesSearchQuery("")
    setKeyboardShift(false)
    setKeyboardMode("letters")
    setKeyboardGlyphs("numbers")
  }, [])

  const handleKeyboardKeyPress = useCallback((key: string) => {
    if (key === "123") {
      setKeyboardMode("symbols")
      setKeyboardGlyphs("numbers")
      return
    }
    if (key === "ABC") {
      setKeyboardMode("letters")
      setKeyboardGlyphs("numbers")
      setKeyboardShift(false)
      return
    }
    if (key === "#+=") {
      setKeyboardMode("symbols")
      setKeyboardGlyphs("punctuation")
      return
    }
    if (key === "shift") {
      setKeyboardShift((current) => !current)
      return
    }
    if (key === "return") {
      setKeyboardShift(false)
      return
    }
    const shifted = keyboardShift && key !== "backspace" && key !== "space"
    setNotesSearchQuery((current) => applyKey(current, key, shifted).query)
    if (shifted || key === "space") setKeyboardShift(false)
  }, [keyboardShift])

  const createQuickNote = useCallback(() => {
    const now = new Date()
    const id = `note-${now.getTime()}`
    const onJournal = tab === "journal" && stack.length === 0
    const dateKey = onJournal ? journal.selectedDate : formatDateKey(now)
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
  }, [tab, stack.length, journal.selectedDate])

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
    notesVisible,
    notesSegment,
    setNotesSegment,
    selectedCollectionId,
    selectedCollection,
    openCollection,
    closeCollection,
    sortBy,
    sortOrder,
    setSortBy,
    setSortOrder,
    isSortOpen,
    setSortOpen,
    menuNoteId,
    setMenuNoteId,
    renameNoteId,
    setRenameNoteId,
    collectionPickerNoteId,
    setCollectionPickerNoteId,
    isNotesSearchActive,
    notesSearchQuery,
    setNotesSearchQuery,
    beginNotesSearch,
    endNotesSearch,
    keyboardShift,
    keyboardMode,
    keyboardGlyphs,
    handleKeyboardKeyPress,
    activeShareNoteId,
    selectedNoteId,
    selectedNote,
    displayName: userProfile.isSignedIn ? userProfile.name : "Guest User",
    selectedAiModel,
    setSelectedAiModel,
    speechLanguage,
    setSpeechLanguage,
    appLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
    userProfile,
    updateDisplayName,
    signOut,
    signIn,
    openSharedPreview,
    openSettings,
    togglePinNote,
    renameNote,
    assignNoteToCollection,
    deleteNote,
    openShareForNote,
    createQuickNote,
    selectNote,
    navigateTab,
    pushScreen,
    popScreen,
    ...journal,
    ...share,
  }
}

export type VTN3AppStore = ReturnType<typeof useVTN3AppStore>
