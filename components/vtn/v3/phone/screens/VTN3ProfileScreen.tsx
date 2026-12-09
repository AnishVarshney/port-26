"use client"

import { useState } from "react"
import { ChevronLeft } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"
import { Avatar } from "@/components/vtn/v3/phone/screens/VTN3SettingsScreen"

export function VTN3ProfileScreen({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null)
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)
  const profile = store.userProfile

  return (
    <div className="h-full overflow-y-auto px-5 pb-28 pt-1">
      <div className="grid h-11 grid-cols-[44px_1fr_44px] items-center">
        <button
          type="button"
          aria-label="Back"
          onClick={store.popScreen}
          className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          style={{
            color: palette.primaryText,
            background: palette.mode === "dark" ? "linear-gradient(160deg, #323232, #000)" : "linear-gradient(160deg, #EBEBEB, #FFFFFF)",
            boxShadow: "4px 4px 12px rgba(0,0,0,0.12)",
          }}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h2 className="text-center text-[20px] font-semibold" style={{ color: palette.primaryText }}>
          Profile
        </h2>
        <span />
      </div>

      <div className="mt-6 flex flex-col items-center">
        <Avatar palette={palette} premium={store.isPremium} name={store.displayName} />
        <p className="mt-3 text-[18px] font-semibold" style={{ color: palette.primaryText }}>
          {store.displayName}
        </p>
        <p className="text-[13px]" style={{ color: palette.secondaryText }}>
          {profile.isSignedIn ? profile.email : "Sign in to view your account"}
        </p>
      </div>

      <div className="mt-6 overflow-hidden" style={{ background: palette.secondaryBackground, borderRadius: 20, boxShadow: palette.cardShadow }}>
        <label className="block px-4 py-3">
          <span className="text-[12px]" style={{ color: palette.secondaryText }}>Name</span>
          <input
            value={profile.isSignedIn ? profile.name : ""}
            disabled={!profile.isSignedIn}
            onChange={(event) => store.updateDisplayName(event.target.value)}
            className="mt-1 w-full bg-transparent text-[16px] font-medium outline-none"
            style={{ color: palette.primaryText }}
            aria-label="Name"
          />
        </label>
        <div className="border-t px-4 py-3" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
          <p className="text-[12px]" style={{ color: palette.secondaryText }}>Email</p>
          <p className="mt-1 text-[16px]" style={{ color: palette.primaryText }}>{profile.email}</p>
        </div>
        <div className="border-t px-4 py-3" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
          <p className="text-[12px]" style={{ color: palette.secondaryText }}>Password management</p>
          <button
            type="button"
            onClick={() => setPasswordOpen((current) => !current)}
            className="mt-2 h-11 w-full rounded-2xl border text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
            style={{ borderColor: palette.secondaryBorder, color: palette.primaryText }}
          >
            Change Password
          </button>
          {passwordOpen && (
            <form
              className="mt-3 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                setPasswordNotice("Password updated")
                setPasswordOpen(false)
              }}
            >
              <input type="password" required placeholder="Current password" aria-label="Current password" className="h-11 rounded-xl px-3 text-[14px] outline-none" style={{ background: palette.controlBackground, color: palette.primaryText }} />
              <input type="password" required minLength={6} placeholder="New password" aria-label="New password" className="h-11 rounded-xl px-3 text-[14px] outline-none" style={{ background: palette.controlBackground, color: palette.primaryText }} />
              <button type="submit" className="h-11 rounded-full text-[14px] text-white" style={{ background: "#FF0D4A" }}>
                Save password
              </button>
            </form>
          )}
          {passwordNotice && <p className="mt-2 text-[13px]" style={{ color: palette.secondaryText }}>{passwordNotice}</p>}
        </div>
        <div className="flex items-center justify-between border-t px-4 py-3" style={{ borderColor: palette.mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)" }}>
          <div>
            <p className="text-[12px]" style={{ color: palette.secondaryText }}>Account type</p>
            <p className="mt-1 text-[16px]" style={{ color: palette.primaryText }}>{store.isPremium ? "Premium" : "Non-premium"}</p>
          </div>
          {store.isPremium ? (
            <span className="rounded-full px-3 py-1 text-[12px] font-semibold text-white" style={{ background: "#FF0D4A" }}>
              Premium Active
            </span>
          ) : (
            <button type="button" onClick={() => store.setPremium(true)} className="rounded-full px-3 py-1 text-[12px] font-semibold text-white" style={{ background: "#FF0D4A" }}>
              Buy Premium
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 overflow-hidden" style={{ background: palette.secondaryBackground, borderRadius: 20, boxShadow: palette.cardShadow }}>
        <button
          type="button"
          onClick={() => {
            if (profile.isSignedIn) {
              store.signOut()
              setSessionNotice("Logged out")
            } else {
              store.signIn()
              setSessionNotice("Signed in")
            }
          }}
          className="flex min-h-12 w-full items-center px-4 text-left text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
          style={{ color: "#FF0D4A" }}
        >
          {profile.isSignedIn ? "Log out" : "Sign in"}
        </button>
      </div>
      {sessionNotice && <p className="mt-3 text-[13px]" style={{ color: palette.secondaryText }}>{sessionNotice}</p>}
    </div>
  )
}
