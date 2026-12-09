"use client"

import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"

const STEPS = [
  {
    id: "home",
    index: "01",
    title: "HomeV2 & Dock",
    note: "Greeting, premium banner, two quick actions, a novels release, and Recent versus Pinned. The dock is a black capsule plus a detached novels circle.",
  },
  {
    id: "notes",
    index: "02",
    title: "Notes & Custom Keyboard",
    note: "My Notes reads the same records as Home. Sort and search run in memory, then the list diffs by note id.",
  },
  {
    id: "share",
    index: "03",
    title: "Public & Private Share",
    note: "A note can leave as a public link or a private email. The share sheet is wired into the stack so the next pass can drop in without a new store.",
  },
  {
    id: "journal",
    index: "04",
    title: "Daily Journal",
    note: "The journal tab owns the week strip and the month calendar. Dates filter the same notes by dateKey.",
  },
  {
    id: "settings",
    index: "05",
    title: "Settings & Theme",
    note: "Light and dark already repaint the phone. Settings will add profile, the model picker, and the share access list.",
  },
] as const

export function LiveFlowInspector({ store }: { store: VTN3AppStore }) {
  const active = stepFor(store)

  return (
    <aside aria-label="Live flow inspector" className="lg:sticky lg:top-8 lg:self-start">
      <p className="font-mono text-[10px] tracking-[0.18em] text-white/35">LIVE_FLOW</p>
      <h3 className="mt-2 text-xl font-medium text-white">What the phone is doing</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/50">
        {store.topScreen ? store.topScreen : store.tab}
        {" · "}
        {store.themeMode}
        {" · "}
        {store.isPremium ? "premium" : "free"}
      </p>
      <ol className="mt-8">
        {STEPS.map((step, index) => {
          const on = index === active
          return (
            <li key={step.id} className="border-t border-white/[0.07] py-4" aria-current={on ? "step" : undefined}>
              <button type="button" onClick={() => jumpTo(store, step.id)} className="flex w-full items-baseline gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]">
                <span className={`font-mono text-[11px] ${on ? "text-[#FF2D55]" : "text-white/30"}`}>{step.index}</span>
                <span className={`text-sm ${on ? "text-white" : "text-white/55"}`}>{step.title}</span>
              </button>
              {on && (
                <p className="mt-2 pl-8 text-sm leading-relaxed text-white/60">
                  {readout(store, step.id, step.note)}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </aside>
  )
}

function notesReadout(store: VTN3AppStore) {
  const parts = [
    "The keyboard is a fixed 216pt QWERTY block — 3–5pt inset, 6pt gaps, 5pt key radius — so the list never resizes while search is open.",
  ]
  if (store.isNotesSearchActive) {
    parts.push(
      store.notesSearchQuery
        ? `Search is filtering “${store.notesSearchQuery}” in memory, then the cards diff by id.`
        : "Search is open with an empty buffer, so the ghost cards stay until the first character.",
    )
  }
  if (store.isSortOpen || store.sortBy !== "dateEdited" || store.sortOrder !== "desc") {
    parts.push(
      `Sort is ${store.sortBy === "dateEdited" ? "date edited" : "name"}, ${store.sortOrder === "asc" ? "ascending" : "descending"} — filter first, then an O(n log n) compare.`,
    )
  }
  if (store.notesSegment === "collections" && !store.selectedCollectionId) {
    parts.push("Collections are folders over the same notes. Counts are derived, not stored.")
  }
  if (store.selectedCollection) {
    parts.push(`Drilled into ${store.selectedCollection.name}. Back returns to the folder list without a new route.`)
  }
  if (store.menuNoteId) {
    parts.push("The context menu is local chrome on the card. Pin, rename, and delete write the shared note record, so Home’s Pinned list updates with it.")
  }
  return parts.join(" ")
}

function journalReadout(store: VTN3AppStore) {
  const count = store.notesForSelectedDate.length
  return [
    "Daily Journal indexes every note by dateKey in notesByDateMap, an O(1) dictionary, so week and month scrubbing never reparses dates.",
    "Home, My Notes, and this calendar share one note list. Creating a note on this tab stamps the selected day, and deleting one clears the crimson dot when that day is empty.",
    store.isMonthExpanded
      ? `The month grid is open on ${store.monthLabel}. Closing it returns to the Monday–Sunday week strip around ${store.selectedDate} without a new route.`
      : `The week strip is showing ${store.selectedDate}, with ${count === 0 ? "the empty date state" : `${count} note${count === 1 ? "" : "s"} on this day`}.`,
  ].join(" ")
}

function readout(store: VTN3AppStore, id: string, fallback: string) {
  if (id === "notes") return notesReadout(store)
  if (id === "journal") return journalReadout(store)
  if (id === "share") return shareReadout(store)
  if (id === "settings") return settingsReadout(store)
  return fallback
}

function shareReadout(store: VTN3AppStore) {
  const noteId = store.activeShareNoteId
  if (!noteId) return "Share is a per-note ACL. Public links are open. Private links require an invited email, and a revoked link stops every viewer."
  const config = store.configFor(noteId)
  const access = store.evaluateNoteAccess(noteId, store.viewerRole)
  return `This note is ${config.shareMode}. The link is ${config.isLinkActive ? "active" : "revoked"} at ${config.publicSlug}. The simulated ${store.viewerRole} viewer is ${access.allowed ? "allowed" : "blocked"} (${access.reason}).`
}

function settingsReadout(store: VTN3AppStore) {
  return `Theme is ${store.themeMode} and the account is ${store.isPremium ? "premium" : "free"}. The same fields drive the hardware bar. Model ${store.selectedAiModel}, speech ${store.speechLanguage}, notifications ${store.notificationsEnabled ? "on" : "off"}. ${store.userProfile.isSignedIn ? store.userProfile.name : "Guest"} is the profile name Home already reads.`
}

function jumpTo(store: VTN3AppStore, id: string) {
  if (id === "home") store.navigateTab("home")
  if (id === "notes") store.navigateTab("notes")
  if (id === "journal") store.navigateTab("journal")
  if (id === "share") store.openShareForNote(store.selectedNoteId ?? store.notes[0]?.id ?? "")
  if (id === "settings") store.openSettings()
}

function stepFor(store: VTN3AppStore) {
  const screen = store.topScreen
  if (screen === "settings" || screen === "profile") return 4
  if (screen === "sharePreview" || screen === "sharedNote") return 2
  if (screen === "editor" || store.tab === "notes") return 1
  if (store.tab === "journal") return 3
  return 0
}
