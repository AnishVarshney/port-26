"use client"

import type { VTN3Palette } from "@/lib/vtn-v3-theme"

export function VTN3JournalEmptyState({ palette }: { palette: VTN3Palette }) {
  const card = palette.mode === "dark" ? "#18181C" : "#FFFFFF"
  const bone = palette.highlight

  return (
    <div className="flex flex-col items-center px-2 pt-4">
      <div className="relative h-[140px] w-full max-w-[280px]" aria-hidden>
        {[
          { rotate: -8, top: 18, scale: 0.92 },
          { rotate: 6, top: 8, scale: 0.96 },
          { rotate: -1, top: 28, scale: 1 },
        ].map((layer) => (
          <div
            key={layer.rotate}
            className="absolute left-6 right-6 h-[78px] px-4 py-3"
            style={{
              top: layer.top,
              background: card,
              borderRadius: 20,
              boxShadow: palette.cardShadow,
              transform: `rotate(${layer.rotate}deg) scale(${layer.scale})`,
            }}
          >
            <div className="h-2.5 w-2/5 rounded" style={{ background: bone }} />
            <div className="mt-3 h-2 w-11/12 rounded" style={{ background: bone }} />
            <div className="mt-2 h-2 w-7/12 rounded" style={{ background: bone }} />
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-[14px]" style={{ color: palette.secondaryText }}>
        No notes created on this date
      </p>
    </div>
  )
}
