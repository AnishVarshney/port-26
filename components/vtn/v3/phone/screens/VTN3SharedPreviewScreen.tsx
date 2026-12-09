"use client"

import { useState } from "react"
import { ChevronLeft } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"
import type { VTN3ViewerRole } from "@/hooks/vtn-v3/use-vtn3-share-flow"

const ROLES: [VTN3ViewerRole, string][] = [
  ["authorized", "Authorized"],
  ["unauthorized", "Uninvited"],
  ["guest", "Guest"],
]

const REASONS = {
  public_link: "Shared via Public Link",
  email_verified: "Verified Email Access",
  email_not_invited: "This private note is restricted to invited verified emails.",
  auth_required: "Sign in with an invited email to open this private note.",
  link_revoked: "The owner turned this link off.",
} as const

export function VTN3SharedPreviewScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const noteId = store.activeShareNoteId ?? store.notes[0]?.id
  const note = store.notes.find((item) => item.id === noteId)
  const access = noteId ? store.evaluateNoteAccess(noteId, store.viewerRole) : { allowed: false, reason: "link_revoked" as const }
  const [requested, setRequested] = useState(false)

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pb-28 pt-1">
      <div className="flex h-11 items-center gap-2">
        <button type="button" aria-label="Back" onClick={store.popScreen} className="flex h-11 w-11 items-center justify-center rounded-full" style={{ color: palette.primaryText, background: palette.controlBackground }}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h2 className="text-[16px] font-semibold" style={{ color: palette.primaryText }}>Shared note</h2>
      </div>

      <div className="mt-4" role="group" aria-label="Simulate Recipient">
        <p className="text-[11px] tracking-wide" style={{ color: palette.secondaryText }}>Simulate Recipient</p>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {ROLES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={store.viewerRole === id}
              onClick={() => {
                store.setViewerRole(id)
                setRequested(false)
              }}
              className="h-10 rounded-full text-[11px]"
              style={{
                background: store.viewerRole === id ? "#FF0D4A" : palette.controlBackground,
                color: store.viewerRole === id ? "#FFFFFF" : palette.primaryText,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {access.allowed && note ? (
        <article className="mt-5 px-4 py-4" style={{ background: palette.secondaryBackground, borderRadius: 24, boxShadow: palette.cardShadow }}>
          <p className="text-[11px] font-semibold" style={{ color: "#FF0D4A" }}>{REASONS[access.reason]}</p>
          <h3 className="mt-2 text-[18px] font-semibold" style={{ color: palette.primaryText }}>{note.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed" style={{ color: palette.secondaryText }}>{note.preview}</p>
        </article>
      ) : (
        <div className="mt-5 px-4 py-5 text-center" style={{ background: palette.secondaryBackground, borderRadius: 24 }}>
          <h3 className="text-[18px] font-semibold" style={{ color: palette.primaryText }}>Access Restricted</h3>
          <p className="mt-2 text-[14px] leading-relaxed" style={{ color: palette.secondaryText }}>{REASONS[access.reason]}</p>
          <button
            type="button"
            onClick={() => setRequested(true)}
            className="mt-4 h-11 rounded-full px-5 text-[14px] font-semibold text-white"
            style={{ background: "#FF0D4A" }}
          >
            {requested ? "Request sent" : "Request Access"}
          </button>
        </div>
      )}
    </div>
  )
}
