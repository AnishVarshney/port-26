"use client"

import { useEffect, useRef, type ReactNode, type RefObject } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Book, ChevronLeft, Folder, Funnel, MoreHorizontal, Search, X } from "lucide-react"
import { vtn3Radius, type VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3Note, VTN3NotesSegment } from "@/hooks/vtn-v3/use-vtn3-app-store"
import { VTN3CollectionsView } from "@/components/vtn/v3/phone/screens/VTN3CollectionsView"
import { VTN3CustomKeyboard } from "@/components/vtn/v3/phone/overlays/VTN3CustomKeyboard"
import { VTN3NoteMenuPopover } from "@/components/vtn/v3/phone/overlays/VTN3NoteMenuPopover"
import { VTN3SortPopover } from "@/components/vtn/v3/phone/overlays/VTN3SortPopover"

const noteCard = (mode: VTN3Palette["mode"]) => (mode === "dark" ? "#18181C" : "#FFFFFF")

export function VTN3MyNotesScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const searchRef = useRef<HTMLInputElement>(null)
  const searching = store.isNotesSearchActive
  const drilled = store.selectedCollection
  const showCollections = store.notesSegment === "collections" && !drilled && !searching
  const showGhost = searching && store.notesSearchQuery.trim() === ""

  useEffect(() => {
    if (searching) searchRef.current?.focus()
  }, [searching])

  return (
    <div
      className="relative flex h-full flex-col px-5 pt-1"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismissChrome(store)
      }}
    >
      <Header palette={palette} store={store} searchRef={searchRef} />

      {!searching && !drilled && (
        <div className="mt-5">
          <NotesSegment palette={palette} value={store.notesSegment} onChange={store.setNotesSegment} />
        </div>
      )}

      <div
        className={`mt-4 min-h-0 flex-1 overflow-y-auto ${searching ? "pb-[292px]" : "pb-28"}`}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) dismissChrome(store)
        }}
      >
        {showGhost ? (
          <SearchGhost palette={palette} />
        ) : showCollections ? (
          <VTN3CollectionsView palette={palette} store={store} />
        ) : (
          <NoteList palette={palette} store={store} />
        )}
      </div>


      <AnimatePresence>
        {searching && <VTN3CustomKeyboard palette={palette} store={store} />}
      </AnimatePresence>
    </div>
  )
}

function Header({
  palette,
  store,
  searchRef,
}: {
  palette: VTN3Palette
  store: VTN3AppStore
  searchRef: RefObject<HTMLInputElement | null>
}) {
  const drilled = store.selectedCollection

  return (
    <div className="relative z-20 flex h-11 items-center gap-2">
      {store.isNotesSearchActive ? (
        <label
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-3"
          style={{
            background: palette.mode === "dark" ? "linear-gradient(135deg, #323232, #000000)" : "linear-gradient(135deg, #EBEBEB, #FFFFFF)",
            boxShadow: "4px 4px 12px rgba(0,0,0,0.12)",
            color: palette.primaryText,
          }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: palette.secondaryText }} aria-hidden />
          <input
            ref={searchRef}
            value={store.notesSearchQuery}
            onChange={(event) => store.setNotesSearchQuery(event.target.value)}
            placeholder="Search notes"
            aria-label="Search notes"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#9C9C9C]"
            style={{ color: palette.primaryText }}
          />
        </label>
      ) : drilled ? (
        <button
          type="button"
          onClick={store.closeCollection}
          className="flex min-w-0 flex-1 items-center gap-1 text-left text-[20px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          style={{ color: palette.primaryText }}
        >
          <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
          <span className="truncate">{drilled.name}</span>
        </button>
      ) : (
        <h2 className="min-w-0 flex-1 truncate text-[20px] font-semibold" style={{ color: palette.primaryText }}>
          My Notes
        </h2>
      )}

      {!store.isNotesSearchActive && (
        <CircleButton
          label={store.isSortOpen ? "Close sort" : "Filter notes"}
          palette={palette}
          onClick={() => {
            store.setMenuNoteId(null)
            store.setSortOpen(!store.isSortOpen)
          }}
        >
          {store.isSortOpen ? <X className="h-4 w-4" /> : <Funnel className="h-4 w-4" />}
        </CircleButton>
      )}
      <CircleButton
        label={store.isNotesSearchActive ? "Close search" : "Search notes"}
        palette={palette}
        onClick={() => (store.isNotesSearchActive ? store.endNotesSearch() : store.beginNotesSearch())}
      >
        {store.isNotesSearchActive ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
      </CircleButton>
      {store.isSortOpen && <VTN3SortPopover palette={palette} store={store} />}
    </div>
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

function NotesSegment({
  palette,
  value,
  onChange,
}: {
  palette: VTN3Palette
  value: VTN3NotesSegment
  onChange: (segment: VTN3NotesSegment) => void
}) {
  const options: [VTN3NotesSegment, string, ReactNode][] = [
    ["notes", "Notes", <Book key="notes" className="h-3.5 w-3.5" aria-hidden />],
    ["collections", "Collections", <Folder key="collections" className="h-3.5 w-3.5" aria-hidden />],
  ]

  return (
    <div
      className="grid h-12 grid-cols-2 gap-1.5 p-1.5"
      style={{ background: palette.controlBackground, borderRadius: vtn3Radius.segmentOuter }}
      role="tablist"
      aria-label="My Notes"
    >
      {options.map(([id, label, icon]) => {
        const selected = value === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(id)}
            className="relative rounded-[10px] text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{ color: palette.primaryText, opacity: selected ? 1 : 0.55, fontWeight: selected ? 600 : 400 }}
          >
            {selected && (
              <motion.span
                layoutId="vtn3-my-notes-segment"
                className="absolute inset-0 rounded-[10px]"
                style={{ background: palette.secondaryBackground, boxShadow: palette.segmentShadow }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {icon}
              {label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function NoteList({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  if (store.notesVisible.length === 0) {
    return (
      <p className="py-10 text-center text-[15px]" style={{ color: palette.secondaryText }}>
        {store.isNotesSearchActive ? `No stories match '${store.notesSearchQuery}'` : "No stories found"}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {store.notesVisible.map((note) => (
          <NoteCard key={note.id} note={note} palette={palette} store={store} />
        ))}
      </AnimatePresence>
    </div>
  )
}

function NoteCard({ note, palette, store }: { note: VTN3Note; palette: VTN3Palette; store: VTN3AppStore }) {
  const open = store.menuNoteId === note.id
  const renaming = store.renameNoteId === note.id

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0 }}
      className="relative"
    >
      <div
        className="px-4 py-4"
        style={{
          background: noteCard(palette.mode),
          borderRadius: vtn3Radius.note,
          boxShadow: palette.cardShadow,
          outline: open ? `1.5px solid ${palette.primaryText}` : "none",
        }}
      >
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={() => store.selectNote(note.id)}
            className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          >
            {renaming ? (
              <input
                autoFocus
                defaultValue={note.title}
                aria-label="Rename note"
                className="w-full rounded-md bg-transparent px-2 text-[16px] font-semibold outline-none"
                style={{ color: palette.primaryText }}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                  if (event.key === "Enter") store.renameNote(note.id, event.currentTarget.value)
                  if (event.key === "Escape") store.setRenameNoteId(null)
                }}
                onBlur={(event) => store.renameNote(note.id, event.currentTarget.value)}
              />
            ) : (
              <span className="block truncate text-[16px] font-semibold" style={{ color: palette.primaryText }}>
                {note.title}
              </span>
            )}
            <span className="mt-1 line-clamp-2 text-[12px] font-light leading-relaxed" style={{ color: "#9C9C9C" }}>
              {note.preview}
            </span>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            {note.isPinned && (
              <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ background: palette.highlight, color: palette.primaryText }}>
                Pinned
              </span>
            )}
            <button
              type="button"
              aria-label={`Actions for ${note.title}`}
              aria-expanded={open}
              onClick={() => {
                store.setSortOpen(false)
                store.setCollectionPickerNoteId(null)
                store.setMenuNoteId(open ? null : note.id)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
              style={{ color: palette.primaryText }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>{open && <VTN3NoteMenuPopover palette={palette} store={store} note={note} />}</AnimatePresence>
    </motion.article>
  )
}

function dismissChrome(store: VTN3AppStore) {
  store.setSortOpen(false)
  store.setMenuNoteId(null)
  store.setCollectionPickerNoteId(null)
  store.setRenameNoteId(null)
}

function SearchGhost({ palette }: { palette: VTN3Palette }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex w-full flex-col gap-3 opacity-70">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="h-[97px] px-4 py-4"
            style={{ background: noteCard(palette.mode), borderRadius: vtn3Radius.cardLarge }}
          >
            <div className="h-3.5 w-2/5 rounded" style={{ background: palette.highlight }} />
            <div className="mt-3 h-2.5 w-11/12 rounded" style={{ background: palette.highlight }} />
            <div className="mt-2 h-2.5 w-7/12 rounded" style={{ background: palette.highlight }} />
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-[15px]" style={{ color: palette.secondaryText }}>
        Searched notes will appear here
      </p>
    </div>
  )
}
