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
    note: "My Notes will filter live from the same note records. The custom keyboard, pin, rename, and delete land on this screen in the next pass.",
  },
  {
    id: "share",
    index: "03",
    title: "Public/Private Share",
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
              <div className="flex items-baseline gap-3">
                <span className={`font-mono text-[11px] ${on ? "text-[#FF2D55]" : "text-white/30"}`}>{step.index}</span>
                <span className={`text-sm ${on ? "text-white" : "text-white/55"}`}>{step.title}</span>
              </div>
              {on && <p className="mt-2 pl-8 text-sm leading-relaxed text-white/60">{step.note}</p>}
            </li>
          )
        })}
      </ol>
    </aside>
  )
}

function stepFor(store: VTN3AppStore) {
  const screen = store.topScreen
  if (screen === "settings" || screen === "profile") return 4
  if (screen === "sharePreview") return 2
  if (screen === "editor" || store.tab === "notes") return 1
  if (store.tab === "journal") return 3
  return 0
}
