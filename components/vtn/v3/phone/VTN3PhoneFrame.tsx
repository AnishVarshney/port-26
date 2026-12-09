"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { BookOpen, CalendarDays, FileText, Home, Plus } from "lucide-react"
import { Poppins } from "next/font/google"
import { vtn3Palette, type VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3DockTab } from "@/hooks/vtn-v3/use-vtn3-app-store"
import { VTN3HomeScreen } from "@/components/vtn/v3/phone/screens/VTN3HomeScreen"
import { VTN3JournalScreen } from "@/components/vtn/v3/phone/screens/VTN3JournalScreen"
import { VTN3NovelsPreviewScreen } from "@/components/vtn/v3/phone/screens/VTN3NovelsPreviewScreen"
import { VTN3ProfileScreen } from "@/components/vtn/v3/phone/screens/VTN3ProfileScreen"
import { VTN3SettingsScreen } from "@/components/vtn/v3/phone/screens/VTN3SettingsScreen"
import { VTN3ShareManagementScreen } from "@/components/vtn/v3/phone/screens/VTN3ShareManagementScreen"
import { VTN3SharedPreviewScreen } from "@/components/vtn/v3/phone/screens/VTN3SharedPreviewScreen"
import { VTN3MyNotesScreen } from "@/components/vtn/v3/phone/screens/VTN3MyNotesScreen"
import { VTN3PlaceholderScreen } from "@/components/vtn/v3/phone/screens/VTN3PlaceholderScreen"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
})

const slide = {
  enter: (direction: number) => ({ x: direction > 0 ? "100%" : "-28%", opacity: direction > 0 ? 1 : 0.65 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? "-28%" : "100%", opacity: 0.65 }),
}

export function VTN3PhoneFrame({ store }: { store: VTN3AppStore }) {
  const palette = vtn3Palette(store.themeMode)
  const screen = store.topScreen ?? store.tab

  return (
    <div className={`${poppins.className} mx-auto w-full max-w-[375px]`}>
      <HardwareBar store={store} />

      <div className="relative mt-6">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-8 h-[78%] w-[86%] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(255,45,85,0.22), transparent 68%)" }}
        />

        <div
          className="relative rounded-[2.7rem] p-[3px]"
          style={{
            background: "linear-gradient(160deg, rgba(255,255,255,0.55), rgba(255,255,255,0.08) 32%, rgba(0,0,0,0.45))",
            boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
          }}
        >
          <div className="rounded-[2.55rem] bg-[#1c1c1e] p-[9px]">
            <div
              className="relative h-[680px] overflow-hidden rounded-[2.15rem]"
              style={{ background: palette.primaryBackground }}
            >
              <div className="absolute left-1/2 top-2 z-20 h-7 w-[104px] -translate-x-1/2 rounded-full bg-black" />
              <div className="relative z-10 flex items-center justify-between px-7 pb-1 pt-3 text-[12px] font-semibold" style={{ color: palette.primaryText }}>
                <span>9:41</span>
                <span className="font-mono text-[10px] tracking-wide opacity-70">LTE</span>
              </div>

              <div className="relative h-[calc(100%-28px)]">
                <AnimatePresence mode="popLayout" initial={false} custom={store.direction}>
                  <motion.div
                    key={screen}
                    className="absolute inset-0"
                    custom={store.direction}
                    variants={slide}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  >
                    <ScreenBody palette={palette} store={store} screen={screen} />
                  </motion.div>
                </AnimatePresence>
                {!(store.isNotesSearchActive && store.tab === "notes" && !store.topScreen) && (
                  <Dock palette={palette} store={store} />
                )}
                <div
                  className="pointer-events-none absolute bottom-1.5 left-1/2 z-30 h-1 w-28 -translate-x-1/2 rounded-full"
                  style={{ background: palette.primaryText, opacity: 0.85 }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ScreenBody({
  palette,
  store,
  screen,
}: {
  palette: VTN3Palette
  store: VTN3AppStore
  screen: string
}) {
  if (screen === "home") return <VTN3HomeScreen palette={palette} store={store} />
  if (screen === "notes") return <VTN3MyNotesScreen palette={palette} store={store} />
  if (screen === "journal") return <VTN3JournalScreen palette={palette} store={store} />
  if (screen === "novels") return <VTN3NovelsPreviewScreen palette={palette} store={store} />
  if (screen === "settings") return <VTN3SettingsScreen palette={palette} store={store} />
  if (screen === "profile") return <VTN3ProfileScreen palette={palette} store={store} />
  if (screen === "sharePreview") return <VTN3ShareManagementScreen palette={palette} store={store} />
  if (screen === "sharedNote") return <VTN3SharedPreviewScreen palette={palette} store={store} />
  if (screen === "editor") {
    return <VTN3PlaceholderScreen palette={palette} store={store} screen={screen} />
  }
  return <VTN3HomeScreen palette={palette} store={store} />
}

function HardwareBar({ store }: { store: VTN3AppStore }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
      <Pair
        label="Appearance"
        value={store.themeMode}
        options={[
          ["light", "Light"],
          ["dark", "Dark"],
        ]}
        onChange={(value) => store.setThemeMode(value)}
      />
      <Pair
        label="Account"
        value={store.isPremium ? "premium" : "free"}
        options={[
          ["free", "Free"],
          ["premium", "Premium"],
        ]}
        onChange={(value) => store.setPremium(value === "premium")}
      />
    </div>
  )
}

function Pair<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] tracking-[0.14em] text-white/35">{label}</p>
      <div className="mt-2 flex gap-1" role="group" aria-label={label}>
        {options.map(([id, name]) => {
          const on = value === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(id)}
              className={`min-h-11 rounded-full px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55] ${
                on ? "text-white" : "text-white/45"
              }`}
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Dock({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const active: VTN3DockTab | null = store.topScreen ? null : store.tab

  return (
    <div className="absolute inset-x-3 bottom-5 z-20 flex items-center gap-3">
      <div
        className="flex h-[70px] min-w-0 flex-1 items-center justify-around rounded-full px-2"
        style={{
          background: palette.bottomBarSurface,
          border: `1px solid ${palette.dockBorder}`,
          boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
        }}
      >
        <DockIcon label="Home" active={active === "home"} palette={palette} onClick={() => store.navigateTab("home")}>
          <Home className="h-5 w-5" />
        </DockIcon>
        <DockIcon label="My Notes" active={active === "notes"} palette={palette} onClick={() => store.navigateTab("notes")}>
          <FileText className="h-5 w-5" />
        </DockIcon>
        <button
          type="button"
          aria-label="Create note"
          onClick={store.createQuickNote}
          className="flex h-9 w-9 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            background: `linear-gradient(140deg, ${palette.accentWarm}, ${palette.accentDeep})`,
            boxShadow: "0 0 16px rgba(255,13,74,0.55)",
            color: palette.mode === "dark" ? "#FFFFFF" : "#000000",
          }}
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
        <DockIcon
          label="Daily Journal"
          active={active === "journal"}
          palette={palette}
          onClick={() => store.navigateTab("journal")}
        >
          <CalendarDays className="h-5 w-5" />
        </DockIcon>
      </div>
      <button
        type="button"
        aria-label="Novels"
        aria-pressed={active === "novels"}
        onClick={() => store.navigateTab("novels")}
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]"
        style={{
          background: palette.bottomBarSurface,
          color: active === "novels" ? palette.bottomBarIconActive : palette.bottomBarIconInactive,
          border: `1px solid ${palette.dockBorder}`,
          boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
        }}
      >
        <BookOpen className="h-5 w-5" aria-hidden />
      </button>
    </div>
  )
}

function DockIcon({
  label,
  active,
  palette,
  onClick,
  children,
}: {
  label: string
  active: boolean
  palette: VTN3Palette
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D55]"
      style={{ color: active ? palette.bottomBarIconActive : palette.bottomBarIconInactive }}
    >
      {children}
    </button>
  )
}
