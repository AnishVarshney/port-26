"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Check, ChevronLeft, X } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"
import { shareUrl } from "@/hooks/vtn-v3/use-vtn3-share-flow"

export function VTN3ShareManagementScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const noteId = store.activeShareNoteId ?? store.selectedNoteId ?? store.notes[0]?.id
  const note = store.notes.find((item) => item.id === noteId)
  const [draft, setDraft] = useState("")
  if (!noteId || !note) {
    return (
      <div className="px-5 pt-6">
        <p style={{ color: palette.secondaryText }}>Choose a note to share.</p>
      </div>
    )
  }
  const config = store.configFor(noteId)
  const url = shareUrl(config.publicSlug)
  const copied = store.copiedNoteId === noteId

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pb-28 pt-1">
      <div className="flex h-11 items-center gap-2">
        <button
          type="button"
          aria-label="Back"
          onClick={store.popScreen}
          className="flex h-11 w-11 items-center justify-center rounded-full"
          style={{ color: palette.primaryText, background: palette.controlBackground }}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-[18px] font-semibold" style={{ color: palette.primaryText }}>
          {note.title}
        </h2>
      </div>

      <div className="mt-5 grid h-12 grid-cols-2 gap-1.5 p-1.5" style={{ background: palette.controlBackground, borderRadius: 14 }} role="tablist" aria-label="Share mode">
        {(
          [
            ["public", "Public Link"],
            ["private", "Private Email Access"],
          ] as const
        ).map(([id, label]) => {
          const selected = config.shareMode === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => store.setShareMode(noteId, id)}
              className="relative rounded-[10px] text-[13px]"
              style={{ color: palette.primaryText, fontWeight: selected ? 600 : 400 }}
            >
              {selected && (
                <motion.span layoutId="vtn3-share-mode" className="absolute inset-0 rounded-[10px]" style={{ background: palette.secondaryBackground, boxShadow: palette.segmentShadow }} />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-[13px] leading-relaxed" style={{ color: palette.secondaryText }}>
        {config.shareMode === "public"
          ? "Anyone who receives the link can view the note."
          : "Only accounts matching invited email addresses can claim the link."}
      </p>

      {config.shareMode === "public" ? (
        <div className="mt-4 p-4" style={{ background: palette.secondaryBackground, borderRadius: 20 }}>
          <p className="break-all text-[13px]" style={{ color: palette.primaryText }}>{url}</p>
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(url).catch(() => undefined)
                store.markCopied(noteId)
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-medium text-white"
              style={{ background: "#FF0D4A" }}
            >
              {copied ? <Check className="h-4 w-4" /> : null}
              {copied ? "Copied to clipboard" : "Copy Link"}
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={config.isLinkActive}
              aria-label="Link active"
              onClick={() => store.setLinkActive(noteId, !config.isLinkActive)}
              className="relative h-7 w-12 rounded-full"
              style={{ background: config.isLinkActive ? "#FF0D4A" : palette.controlBackground }}
            >
              <span className="absolute top-0.5 h-6 w-6 rounded-full bg-white" style={{ left: config.isLinkActive ? 22 : 2 }} />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const sent = store.addAuthorizedEmail(noteId, draft)
              if (sent) setDraft("")
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              type="email"
              placeholder="name@email.com"
              aria-label="Invite email"
              className="h-11 min-w-0 flex-1 rounded-full px-4 text-[14px] outline-none"
              style={{ background: palette.secondaryBackground, color: palette.primaryText }}
            />
            <button type="submit" className="h-11 shrink-0 rounded-full px-4 text-[13px] font-semibold text-white" style={{ background: "#FF0D4A" }}>
              Send Invite
            </button>
          </form>
          {config.inviteFeedback && (
            <p className="mt-2 text-[12px]" style={{ color: config.inviteFeedback === "Invite Sent" ? "#FF0D4A" : palette.secondaryText }}>
              {config.inviteFeedback}
            </p>
          )}
          <ul className="mt-3 flex flex-col gap-2">
            {config.authorizedEmails.map((email) => (
              <li key={email} className="flex items-center justify-between rounded-2xl px-3 py-2" style={{ background: palette.secondaryBackground }}>
                <span className="min-w-0">
                  <span className="block truncate text-[14px]" style={{ color: palette.primaryText }}>{email}</span>
                  <span className="text-[11px]" style={{ color: palette.secondaryText }}>Sent via email</span>
                </span>
                <button type="button" aria-label={`Remove ${email}`} onClick={() => store.removeAuthorizedEmail(noteId, email)} style={{ color: palette.secondaryText }}>
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={store.openSharedPreview}
        className="mt-6 h-12 rounded-full text-[14px] font-semibold text-white"
        style={{ background: "#FF0D4A" }}
      >
        Test Opening Shared Link →
      </button>
    </div>
  )
}
