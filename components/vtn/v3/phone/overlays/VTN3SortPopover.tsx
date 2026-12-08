"use client"

import { motion } from "framer-motion"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore, VTN3SortBy, VTN3SortOrder } from "@/hooks/vtn-v3/use-vtn3-app-store"

export function VTN3SortPopover({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  return (
    <motion.div
      role="dialog"
      aria-label="Sort by"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute right-0 top-12 z-40 w-[220px] origin-top-right px-0 py-4"
      style={{
        background: palette.primaryBackground,
        borderRadius: 16,
        boxShadow: "0 3px 30px rgba(0,0,0,0.30)",
      }}
    >
      <p className="px-4 text-[12px] font-medium text-[#8E8E93]">Sort by</p>
      <div className="mt-3">
        <SortRow label="Date Edited" selected={store.sortBy === "dateEdited"} palette={palette} onSelect={() => store.setSortBy("dateEdited")} />
        <SortRow label="Name" selected={store.sortBy === "name"} palette={palette} onSelect={() => store.setSortBy("name")} />
      </div>
      <div className="mx-4 my-2 h-px" style={{ background: palette.mode === "dark" ? "#3A3A3C" : "#E5E5EA" }} />
      <SortRow label="Ascending" selected={store.sortOrder === "asc"} palette={palette} onSelect={() => store.setSortOrder("asc")} />
      <SortRow label="Descending" selected={store.sortOrder === "desc"} palette={palette} onSelect={() => store.setSortOrder("desc")} />
    </motion.div>
  )
}

function SortRow({
  label,
  selected,
  palette,
  onSelect,
}: {
  label: string
  selected: boolean
  palette: VTN3Palette
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className="flex min-h-9 w-full items-center gap-4 px-4 text-left text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF0D4A]"
      style={{ color: palette.primaryText }}
    >
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border"
        style={{ borderColor: selected ? palette.primaryText : "#C7C7CC" }}
        aria-hidden
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full" style={{ background: palette.primaryText }} />}
      </span>
      {label}
    </button>
  )
}

export type { VTN3SortBy, VTN3SortOrder }
