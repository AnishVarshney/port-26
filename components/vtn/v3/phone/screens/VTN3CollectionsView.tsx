"use client"

import { Folder } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import { vtn3Radius } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"

export function VTN3CollectionsView({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const query = store.isNotesSearchActive ? store.notesSearchQuery.trim().toLocaleLowerCase() : ""
  const collections = store.collections.filter((collection) => !query || collection.name.toLocaleLowerCase().includes(query))

  if (store.isNotesSearchActive && query === "") return null

  return (
    <div className="flex flex-col gap-3">
      {collections.map((collection) => {
        const count = store.notes.filter((note) => note.collectionId === collection.id).length
        return (
          <button
            key={collection.id}
            type="button"
            onClick={() => store.openCollection(collection.id)}
            className="flex min-h-[72px] items-center gap-4 px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{
              background: palette.secondaryBackground,
              borderRadius: vtn3Radius.cardLarge,
              boxShadow: palette.cardShadow,
              color: palette.primaryText,
            }}
          >
            <Folder className="h-10 w-10 shrink-0" strokeWidth={1.5} aria-hidden />
            <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{collection.name}</span>
            <span className="shrink-0 text-[12px]" style={{ color: palette.secondaryText }}>
              {count === 1 ? "1 note" : `${count} notes`}
            </span>
          </button>
        )
      })}
    </div>
  )
}
