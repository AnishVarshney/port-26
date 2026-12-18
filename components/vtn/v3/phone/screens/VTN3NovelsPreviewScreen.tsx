"use client"

import { BookOpen } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"
import { scrollToChapter } from "@/hooks/vtn-v3/use-vtn-chapter-spy"

export function VTN3NovelsPreviewScreen({ palette }: { palette: VTN3Palette; store: VTN3AppStore }) {
  return (
    <div className="flex h-full flex-col justify-center px-6 pb-28">
      <article className="px-5 py-6" style={{ background: palette.secondaryBackground, borderRadius: 24, boxShadow: palette.cardShadow }}>
        <BookOpen className="h-6 w-6" style={{ color: "#FF0D4A" }} aria-hidden />
        <p className="mt-4 font-mono text-[10px] tracking-[0.16em]" style={{ color: palette.secondaryText }}>
          VOLUME_III
        </p>
        <h2 className="mt-2 text-[22px] font-semibold leading-tight" style={{ color: palette.primaryText }}>
          Novels Reader — Volume III Preview
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed" style={{ color: palette.secondaryText }}>
          The detached novels circle is reserved for the reader. Home already points The Guardian here.
        </p>
        <button
          type="button"
          onClick={() => scrollToChapter("novels-ecosystem")}
          className="mt-5 h-11 rounded-full px-5 text-[14px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{ background: "#FF0D4A" }}
        >
          Explore Novels Ecosystem
        </button>
      </article>
    </div>
  )
}
