"use client"

import { useState } from "react"
import { vtn3BrandCrimson } from "@/lib/vtn-v3-theme"

const V2 = [
  "Four equal utility tiles",
  "Settings as a buried destination",
  "No novels surface on home",
  "A static tab bar",
]

const V3 = [
  "Greeting header and avatar",
  "Go Premium banner when the account is free",
  "Quick actions plus a New Releases card",
  "Recent / Pinned notes over a floating dock",
]

export function BrandEvolutionHeader() {
  return (
    <header className="max-w-6xl">
      <div className="inline-flex items-center gap-2">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2D55] opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: vtn3BrandCrimson }} />
        </span>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#FF2D55] sm:text-[11px]">
          PHASE_06 // VTN_3.0_PRODUCT_EXPERIENCE
        </p>
      </div>

      <h2 id="vtn3-product-heading" className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
        A consumer home,
        <span className="mt-1 block text-white/45">not a utility grid.</span>
      </h2>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">
        v2 treated home as four equal actions. v3 opens with a person, invites premium only when it is missing, and lets notes, novels, and the dock share one architecture.
      </p>

      <div className="mt-12 border-t border-white/[0.07] pt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <IconSpecimen />
          <div className="grid gap-8 sm:grid-cols-2">
            <DiffColumn kicker="v2" title="Utility grid" items={V2} />
            <DiffColumn kicker="v3" title="Consumer home" items={V3} accent />
          </div>
        </div>
      </div>
    </header>
  )
}

function IconSpecimen() {
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.18em] text-white/35">MARK</p>
      <div className="mt-4 flex items-end gap-6">
        <AppMark src="/vtn/icons/icon-light.png" label="Light" />
        <AppMark src="/vtn/icons/icon-dark-crimson.png" label="Dark crimson" />
      </div>
    </div>
  )
}

function AppMark({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="m-0">
      {failed ? (
        <PenNibMark />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={72}
          height={72}
          className="h-[72px] w-[72px] rounded-[18px] object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption className="mt-3 font-mono text-[10px] tracking-wide text-white/40">{label}</figcaption>
    </figure>
  )
}

function PenNibMark() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden className="rounded-[18px] bg-[#171717]">
      <path d="M36 14c8 10 12 18 12 26a12 12 0 1 1-24 0c0-8 4-16 12-26z" fill="#FF2D55" />
      <path d="M18 50c6-2 12-2 18 0s12 2 18 0" fill="none" stroke="#F9F9F9" strokeWidth="1.5" />
      <path d="M20 56c5 2 10 1 16-2s11-3 16-1" fill="none" stroke="#F9F9F9" strokeWidth="1.5" opacity="0.7" />
    </svg>
  )
}

function DiffColumn({
  kicker,
  title,
  items,
  accent = false,
}: {
  kicker: string
  title: string
  items: string[]
  accent?: boolean
}) {
  return (
    <div className="border-t border-white/[0.07] pt-4">
      <p className={`font-mono text-[10px] tracking-[0.18em] ${accent ? "text-[#FF2D55]" : "text-white/35"}`}>
        {kicker}
      </p>
      <h3 className="mt-2 text-lg font-medium text-white">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="text-sm leading-relaxed text-white/60">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
