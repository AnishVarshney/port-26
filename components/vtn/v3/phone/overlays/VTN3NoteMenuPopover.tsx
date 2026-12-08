"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { Folder, Pencil, Pin, Share2, Trash2 } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3Note } from "@/hooks/vtn-v3/use-vtn3-app-store"

export function VTN3NoteMenuPopover({
  palette,
  store,
  note,
}: {
  palette: VTN3Palette
  store: VTN3AppStore
  note: VTN3Note
}) {
  const picking = store.collectionPickerNoteId === note.id

  return (
    <motion.div
      role="menu"
      aria-label={`Actions for ${note.title}`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden"
      style={{
        background: palette.secondaryBackground,
        borderRadius: 16,
        boxShadow: "0 8px 28px rgba(0,0,0,0.18)",
      }}
    >
      {picking ? (
        store.collections.map((collection) => (
          <button
            key={collection.id}
            type="button"
            role="menuitem"
            onClick={() => store.assignNoteToCollection(note.id, collection.id)}
            className="flex min-h-11 w-full items-center justify-between px-4 text-left text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{ color: palette.primaryText }}
          >
            <span>{collection.name}</span>
            {note.collectionId === collection.id && (
              <span className="text-[12px]" style={{ color: palette.secondaryText }}>
                Current
              </span>
            )}
          </button>
        ))
      ) : (
        <>
          <MenuRow icon={<Pencil className="h-4 w-4" />} label="Rename" palette={palette} onClick={() => store.setRenameNoteId(note.id)} />
          <MenuRow
            icon={<Folder className="h-4 w-4" />}
            label="Add to Collection"
            palette={palette}
            onClick={() => store.setCollectionPickerNoteId(note.id)}
          />
          <MenuRow
            icon={<Pin className="h-4 w-4" />}
            label={note.isPinned ? "Unpin from home screen" : "Pin to home screen"}
            palette={palette}
            onClick={() => store.togglePinNote(note.id)}
          />
          <MenuRow icon={<Share2 className="h-4 w-4" />} label="Share" palette={palette} onClick={() => store.openShareForNote(note.id)} />
          <MenuRow
            icon={<Trash2 className="h-4 w-4" />}
            label="Delete note"
            palette={palette}
            destructive
            onClick={() => store.deleteNote(note.id)}
          />
        </>
      )}
    </motion.div>
  )
}

function MenuRow({
  icon,
  label,
  palette,
  destructive,
  onClick,
}: {
  icon: ReactNode
  label: string
  palette: VTN3Palette
  destructive?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{ color: destructive ? palette.novelAccent : palette.primaryText }}
    >
      {icon}
      {label}
    </button>
  )
}
