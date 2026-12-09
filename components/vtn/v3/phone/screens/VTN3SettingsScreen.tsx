"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"

const MODELS = ["GPT-4o", "Claude 3.5", "Gemini Pro"]
const SPEECH = ["English", "Hindi", "Spanish"]

export function VTN3SettingsScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const [notice, setNotice] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const [speechOpen, setSpeechOpen] = useState(false)
  const profile = store.userProfile

  return (
    <div className="relative h-full overflow-y-auto px-5 pb-28 pt-1">
      <div className="grid h-11 grid-cols-[44px_1fr_44px] items-center">
        <Circle label="Back" palette={palette} onClick={store.popScreen}>
          <ChevronLeft className="h-4 w-4" />
        </Circle>
        <h2 className="text-center text-[20px] font-semibold" style={{ color: palette.primaryText }}>
          Settings
        </h2>
        <span />
      </div>

      <button
        type="button"
        onClick={() => store.pushScreen("profile")}
        className="mt-5 flex w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      >
        <Avatar palette={palette} premium={store.isPremium} name={store.displayName} />
        <span className="min-w-0">
          <span className="block truncate text-[18px] font-semibold" style={{ color: palette.primaryText }}>
            {store.displayName}
          </span>
          <span className="block truncate text-[13px]" style={{ color: palette.secondaryText }}>
            {profile.isSignedIn ? profile.email : "Sign in to view your account"}
          </span>
        </span>
      </button>

      {!store.isPremium && (
        <button
          type="button"
          onClick={() => store.setPremium(true)}
          className="mt-5 flex h-[84px] w-full items-center justify-between px-5 text-left"
          style={{
            borderRadius: 25,
            background: `linear-gradient(135deg, ${palette.premiumBannerStart}, ${palette.premiumBannerEnd})`,
          }}
        >
          <span>
            <span className="block text-[16px] font-semibold" style={{ color: palette.premiumBannerTitle }}>
              Go Premium
            </span>
            <span className="block text-[12px]" style={{ color: palette.premiumBannerSubtitle }}>
              Upgrade your experience
            </span>
          </span>
          <ChevronRight className="h-4 w-4" style={{ color: palette.premiumBannerTitle }} />
        </button>
      )}

      {notice && (
        <p className="mt-4 text-[13px]" style={{ color: palette.secondaryText }}>
          {notice}
        </p>
      )}

      <Section title="General" palette={palette}>
        <Row label="Profile" palette={palette} onClick={() => store.pushScreen("profile")} trailing={<ChevronRight className="h-4 w-4" />} />
        <div className="flex min-h-12 items-center justify-between border-t px-4" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
          <span className="text-[15px]" style={{ color: palette.primaryText }}>Theme</span>
          <span className="flex gap-2" role="group" aria-label="Theme">
            {(["light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={store.themeMode === mode}
                onClick={() => store.setThemeMode(mode)}
                className="h-8 w-8 rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
                style={{
                  background: mode === "light" ? "#FFFFFF" : "#0D0D0D",
                  borderColor: store.themeMode === mode ? "#FF0D4A" : palette.secondaryBorder,
                  boxShadow: store.themeMode === mode ? "0 0 0 2px rgba(255,13,74,0.25)" : "none",
                }}
                aria-label={mode === "light" ? "Light theme" : "Dark theme"}
              />
            ))}
          </span>
        </div>
        <Picker
          label="AI Model"
          value={store.selectedAiModel}
          open={modelOpen}
          options={MODELS}
          palette={palette}
          onToggle={() => {
            setSpeechOpen(false)
            setModelOpen((current) => !current)
          }}
          onSelect={(value) => {
            store.setSelectedAiModel(value)
            setModelOpen(false)
          }}
        />
        <Picker
          label="Speech Language"
          value={store.speechLanguage}
          open={speechOpen}
          options={SPEECH}
          palette={palette}
          onToggle={() => {
            setModelOpen(false)
            setSpeechOpen((current) => !current)
          }}
          onSelect={(value) => {
            store.setSpeechLanguage(value)
            setSpeechOpen(false)
          }}
        />
        <Row label="App Language" palette={palette} trailing={<span className="text-[13px]">{store.appLanguage}</span>} />
        <div className="flex min-h-12 items-center justify-between border-t px-4" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
          <span className="text-[15px]" style={{ color: palette.primaryText }}>Notifications</span>
          <button
            type="button"
            role="switch"
            aria-checked={store.notificationsEnabled}
            onClick={() => store.setNotificationsEnabled(!store.notificationsEnabled)}
            className="relative h-7 w-12 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{ background: store.notificationsEnabled ? "#FF0D4A" : palette.controlBackground }}
          >
            <span
              className="absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform"
              style={{ left: store.notificationsEnabled ? 22 : 2 }}
            />
          </button>
        </div>
        <Row
          label="Change plan"
          palette={palette}
          onClick={() => store.setPremium(!store.isPremium)}
          trailing={<span className="text-[13px]">{store.isPremium ? "Premium" : "Free"}</span>}
        />
        <Row label="App Tutorial" palette={palette} onClick={() => setNotice("Tutorial replay is staged from this row.")} trailing={<ChevronRight className="h-4 w-4" />} />
      </Section>

      <Section title="Support" palette={palette}>
        <Row label="Rate us" palette={palette} onClick={() => setNotice("Thanks for rating VoiceToNotes.")} trailing={<ChevronRight className="h-4 w-4" />} />
        <Row label="Share the app" palette={palette} onClick={() => setNotice("App link copied for sharing.")} trailing={<ChevronRight className="h-4 w-4" />} />
        <Row label="Report a Bug" palette={palette} onClick={() => setNotice("Bug report drafted.")} trailing={<ChevronRight className="h-4 w-4" />} />
      </Section>

      <Section title="About" palette={palette}>
        <Row label="Privacy Policy" palette={palette} onClick={() => setNotice("Privacy policy opens from the live app.")} trailing={<ChevronRight className="h-4 w-4" />} />
        <Row label="Terms of service" palette={palette} onClick={() => setNotice("Terms of service opens from the live app.")} trailing={<ChevronRight className="h-4 w-4" />} />
        <Row label="About us" palette={palette} onClick={() => setNotice("VoiceToNotes, built by Anish Varshney.")} trailing={<ChevronRight className="h-4 w-4" />} />
      </Section>

      <Section title="Need to leave?" palette={palette}>
        <Row label="Delete Account" palette={palette} destructive onClick={() => setConfirmDelete(true)} />
      </Section>

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="absolute inset-0 z-40 flex items-end justify-center px-5 pb-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ background: "rgba(0,0,0,0.45)" }}
          >
            <motion.div
              role="dialog"
              aria-labelledby="delete-account-title"
              initial={{ y: 24 }}
              animate={{ y: 0 }}
              exit={{ y: 24 }}
              className="w-full p-5"
              style={{ background: palette.secondaryBackground, borderRadius: 24 }}
            >
              <h3 id="delete-account-title" className="text-[18px] font-semibold" style={{ color: palette.primaryText }}>
                Delete account?
              </h3>
              <p className="mt-2 text-[14px]" style={{ color: palette.secondaryText }}>
                This signs Andrew out of the sandbox. Notes stay on the device.
              </p>
              <div className="mt-4 flex gap-2">
                <button type="button" className="h-11 flex-1 rounded-full text-[14px]" style={{ background: palette.controlBackground, color: palette.primaryText }} onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="h-11 flex-1 rounded-full text-[14px] text-white"
                  style={{ background: "#FF0D4A" }}
                  onClick={() => {
                    store.signOut()
                    setConfirmDelete(false)
                    setNotice("Account signed out.")
                  }}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Section({ title, palette, children }: { title: string; palette: VTN3Palette; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 px-1 text-[12px] font-medium" style={{ color: palette.secondaryText }}>
        {title}
      </h3>
      <div className="overflow-hidden" style={{ background: palette.secondaryBackground, borderRadius: 20, boxShadow: palette.cardShadow }}>
        {children}
      </div>
    </section>
  )
}

function Row({
  label,
  palette,
  trailing,
  destructive,
  onClick,
}: {
  label: string
  palette: VTN3Palette
  trailing?: ReactNode
  destructive?: boolean
  onClick?: () => void
}) {
  const Tag = onClick ? "button" : "div"
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="flex min-h-12 w-full items-center justify-between border-t px-4 text-left first:border-t-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)", color: destructive ? "#FF0D4A" : palette.primaryText }}
    >
      <span className="text-[15px]">{label}</span>
      <span style={{ color: palette.secondaryText }}>{trailing}</span>
    </Tag>
  )
}

function Picker({
  label,
  value,
  open,
  options,
  palette,
  onToggle,
  onSelect,
}: {
  label: string
  value: string
  open: boolean
  options: string[]
  palette: VTN3Palette
  onToggle: () => void
  onSelect: (value: string) => void
}) {
  return (
    <div className="border-t px-4 py-2" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
      <button type="button" onClick={onToggle} className="flex min-h-10 w-full items-center justify-between text-left" aria-expanded={open}>
        <span className="text-[15px]" style={{ color: palette.primaryText }}>{label}</span>
        <span className="rounded-full px-3 py-1 text-[12px]" style={{ background: palette.controlBackground, color: palette.primaryText }}>
          {value}
        </span>
      </button>
      {open && (
        <div className="mb-2 flex flex-wrap gap-2">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === value}
              onClick={() => onSelect(option)}
              className="rounded-full px-3 py-1 text-[12px]"
              style={{
                background: option === value ? "#FF0D4A" : palette.controlBackground,
                color: option === value ? "#FFFFFF" : palette.primaryText,
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Circle({ label, palette, onClick, children }: { label: string; palette: VTN3Palette; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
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

export function Avatar({ palette, premium, name }: { palette: VTN3Palette; premium: boolean; name: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span
      className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full text-[22px] font-semibold"
      style={{
        background: palette.secondaryBackground,
        color: palette.primaryText,
        boxShadow: premium ? "0 0 0 2px #FF0D4A" : `0 0 0 1.5px ${palette.primaryText}`,
      }}
    >
      {!failed ? (
        <img src="/vtn/avatar-profile.png" alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        name.slice(0, 1).toUpperCase()
      )}
    </span>
  )
}
