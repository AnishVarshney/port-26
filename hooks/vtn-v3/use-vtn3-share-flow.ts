"use client"

import { useCallback, useState } from "react"

export type VTN3ShareMode = "public" | "private"
export type VTN3ViewerRole = "authorized" | "unauthorized" | "guest"
export type VTN3AccessReason = "public_link" | "email_verified" | "email_not_invited" | "auth_required" | "link_revoked"

export type VTN3NoteShareConfig = {
  shareMode: VTN3ShareMode
  isLinkActive: boolean
  publicSlug: string
  authorizedEmails: string[]
  inviteFeedback: string | null
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function shareUrl(slug: string) {
  return `https://voicetonotes.ai/s/${slug}`
}

export function evaluateNoteAccess(
  config: VTN3NoteShareConfig | undefined,
  viewerRole: VTN3ViewerRole,
): { allowed: boolean; reason: VTN3AccessReason } {
  if (!config || !config.isLinkActive) return { allowed: false, reason: "link_revoked" }
  if (config.shareMode === "public") return { allowed: true, reason: "public_link" }
  if (viewerRole === "guest") return { allowed: false, reason: "auth_required" }
  if (viewerRole === "unauthorized") return { allowed: false, reason: "email_not_invited" }
  return { allowed: true, reason: "email_verified" }
}

function freshConfig(noteId: string): VTN3NoteShareConfig {
  return {
    shareMode: "public",
    isLinkActive: true,
    publicSlug: noteId.replace(/^note-/, ""),
    authorizedEmails: ["maya@voicetonotes.ai"],
    inviteFeedback: null,
  }
}

export function useVTN3ShareFlow() {
  const [configs, setConfigs] = useState<Record<string, VTN3NoteShareConfig>>({})
  const [viewerRole, setViewerRole] = useState<VTN3ViewerRole>("authorized")
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null)

  const configFor = useCallback(
    (noteId: string) => configs[noteId] ?? freshConfig(noteId),
    [configs],
  )

  const patch = useCallback((noteId: string, update: (current: VTN3NoteShareConfig) => VTN3NoteShareConfig) => {
    setConfigs((current) => {
      const base = current[noteId] ?? freshConfig(noteId)
      return { ...current, [noteId]: update(base) }
    })
  }, [])

  const setShareMode = useCallback(
    (noteId: string, shareMode: VTN3ShareMode) => {
      setCopiedNoteId(null)
      patch(noteId, (current) => ({ ...current, shareMode, inviteFeedback: null }))
    },
    [patch],
  )

  const setLinkActive = useCallback(
    (noteId: string, isLinkActive: boolean) => {
      patch(noteId, (current) => ({ ...current, isLinkActive }))
    },
    [patch],
  )

  const addAuthorizedEmail = useCallback(
    (noteId: string, email: string) => {
      const next = email.trim().toLowerCase()
      if (!EMAIL.test(next)) {
        patch(noteId, (current) => ({ ...current, inviteFeedback: "Enter a valid email" }))
        return false
      }
      patch(noteId, (current) => {
        if (current.authorizedEmails.includes(next)) {
          return { ...current, inviteFeedback: "Invite Sent" }
        }
        return { ...current, authorizedEmails: [...current.authorizedEmails, next], inviteFeedback: "Invite Sent" }
      })
      return true
    },
    [patch],
  )

  const removeAuthorizedEmail = useCallback(
    (noteId: string, email: string) => {
      patch(noteId, (current) => ({
        ...current,
        authorizedEmails: current.authorizedEmails.filter((item) => item !== email),
        inviteFeedback: null,
      }))
    },
    [patch],
  )

  const markCopied = useCallback((noteId: string) => {
    setCopiedNoteId(noteId)
  }, [])

  return {
    viewerRole,
    setViewerRole,
    copiedNoteId,
    configFor,
    evaluateNoteAccess: (noteId: string, role: VTN3ViewerRole = viewerRole) =>
      evaluateNoteAccess(configs[noteId] ?? freshConfig(noteId), role),
    setShareMode,
    setLinkActive,
    addAuthorizedEmail,
    removeAuthorizedEmail,
    markCopied,
  }
}
