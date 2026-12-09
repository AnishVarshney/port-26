"use client"

import { ChevronLeft } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3SubScreen } from "@/hooks/vtn-v3/use-vtn3-app-store"

const COPY: Record<VTN3SubScreen | "notes" | "journal" | "novels", { title: string; body: string }> = {
  notes: {
    title: "My Notes",
    body: "Collections, search, and the custom keyboard arrive in the next pass. Home still owns the live note list.",
  },
  journal: {
    title: "Daily Journal",
    body: "The week strip and month calendar arrive in the next pass. Notes already carry a dateKey for that filter.",
  },
  novels: {
    title: "Novels",
    body: "The reader is the detached dock destination. The home release card already points here.",
  },
  settings: {
    title: "Settings",
    body: "Theme and premium already update the phone from the hardware bar. The settings list arrives next.",
  },
  profile: {
    title: "Profile",
    body: "Andrew’s account screen shares this stack with Settings. It arrives in the same pass.",
  },
  editor: {
    title: "Editor",
    body: "The writing surface, keyboard, and share sheet arrive next. This note is already selected.",
  },
  sharePreview: {
    title: "Share",
    body: "Public link versus private email will preview here.",
  },
  sharedNote: {
    title: "Shared note",
    body: "The recipient preview opens from the share sheet.",
  },
}

export function VTN3PlaceholderScreen({
  palette,
  store,
  screen,
}: {
  palette: VTN3Palette
  store: VTN3AppStore
  screen: keyof typeof COPY
}) {
  const copy = COPY[screen]
  const noteTitle = screen === "editor" ? store.selectedNote?.title : null

  return (
    <div className="flex h-full flex-col px-5 pt-2" style={{ color: palette.primaryText }}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (store.topScreen ? store.popScreen() : store.navigateTab("home"))}
          className="inline-flex min-h-11 items-center gap-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          style={{ color: palette.novelAccent }}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Back
        </button>
        <button
          type="button"
          onClick={() => store.navigateTab("home")}
          className="min-h-11 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          style={{ color: palette.secondaryText }}
        >
          Home
        </button>
      </div>
      <div className="mt-8">
        <p className="font-mono text-[10px] tracking-[0.16em]" style={{ color: palette.secondaryText }}>
          NEXT_PASS
        </p>
        <h2 className="mt-2 text-[22px] font-semibold leading-tight">{noteTitle ?? copy.title}</h2>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: palette.secondaryText }}>
          {copy.body}
        </p>
      </div>
    </div>
  )
}
