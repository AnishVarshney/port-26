"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { Delete, Globe, Mic, ArrowUp, CornerDownLeft } from "lucide-react"
import type { VTN3Palette } from "@/lib/vtn-v3-theme"
import type { VTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"

const LETTERS = ["qwertyuiop".split(""), "asdfghjkl".split(""), "zxcvbnm".split("")] as const
const NUMBERS = [
  "1234567890".split(""),
  ["-", "/", ":", ";", "(", ")", "$", "&", "@", '"'],
  [".", ",", "?", "!", "'"],
]
const PUNCTUATION = [
  ["[", "]", "{", "}", "#", "%", "^", "*", "+", "="],
  ["_", "\\", "|", "~", "<", ">", "€", "£", "¥", "•"],
  [".", ",", "?", "!", "'"],
]

const lightKeys = {
  board: "#D1D1D6",
  character: "#FFFFFF",
  special: "#C7C7CC",
  ink: "#000000",
}
const darkKeys = {
  board: "#1C1C1E",
  character: "#636366",
  special: "#3A3A3C",
  ink: "#FFFFFF",
}

export function VTN3CustomKeyboard({ palette, store }: { palette: VTN3Palette; store: VTN3AppStore }) {
  const colors = palette.mode === "dark" ? darkKeys : lightKeys
  const symbols = store.keyboardMode === "symbols"
  const punct = symbols && store.keyboardGlyphs === "punctuation"
  const top = symbols ? (punct ? PUNCTUATION[0] : NUMBERS[0]) : LETTERS[0]
  const middle = symbols ? (punct ? PUNCTUATION[1] : NUMBERS[1]) : LETTERS[1]
  const low = symbols ? (punct ? PUNCTUATION[2] : NUMBERS[2]) : LETTERS[2]

  return (
    <motion.div
      role="group"
      aria-label="Custom keyboard"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 360, damping: 34 }}
      className="absolute inset-x-0 bottom-0 z-30"
      style={{ background: colors.board, padding: "6px 3px 8px" }}
    >
      <div className="flex flex-col" style={{ gap: 5 }}>
        <KeyRow keys={top} colors={colors} onKey={store.handleKeyboardKeyPress} shift={store.keyboardShift && !symbols} />
        <KeyRow keys={middle} colors={colors} inset onKey={store.handleKeyboardKeyPress} shift={store.keyboardShift && !symbols} />
        <div className="flex items-center gap-1 px-0.5">
          {symbols ? (
            <Special label={punct ? "123" : "#+="} colors={colors} onClick={() => store.handleKeyboardKeyPress(punct ? "123" : "#+=")} wide />
          ) : (
            <Special label="shift" colors={colors} onClick={() => store.handleKeyboardKeyPress("shift")} active={store.keyboardShift} wide>
              <ArrowUp className="h-4 w-4" />
            </Special>
          )}
          <div className="flex min-w-0 flex-1 gap-1">
            {low.map((key) => (
              <Key key={key} label={store.keyboardShift && !symbols ? key.toUpperCase() : key} colors={colors} onClick={() => store.handleKeyboardKeyPress(key)} />
            ))}
          </div>
          <Special label="Delete" colors={colors} onClick={() => store.handleKeyboardKeyPress("backspace")} wide>
            <Delete className="h-4 w-4" />
          </Special>
        </div>
        <div className="flex items-center gap-1 px-0.5">
          <Special label={symbols ? "ABC" : "123"} colors={colors} onClick={() => store.handleKeyboardKeyPress(symbols ? "ABC" : "123")} wider />
          <Key label="space" colors={colors} grow onClick={() => store.handleKeyboardKeyPress("space")} />
          <button
            type="button"
            aria-label="Search"
            onClick={() => store.handleKeyboardKeyPress("return")}
            className="flex h-10 w-14 items-center justify-center rounded-[5px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{ background: "#007AFF" }}
          >
            <CornerDownLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-2 pb-1">
        <button
          type="button"
          aria-label="Emoji and symbols"
          onClick={() => store.handleKeyboardKeyPress(symbols ? "ABC" : "123")}
          className="flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          style={{ color: colors.ink }}
        >
          <Globe className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Voice search"
          onClick={() => store.pushScreen("editor")}
          className="flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          style={{ color: colors.ink }}
        >
          <Mic className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  )
}

function KeyRow({
  keys,
  colors,
  inset,
  shift,
  onKey,
}: {
  keys: readonly string[]
  colors: typeof lightKeys
  inset?: boolean
  shift: boolean
  onKey: (key: string) => void
}) {
  return (
    <div className={`flex gap-1 ${inset ? "px-3" : "px-0.5"}`}>
      {keys.map((key) => (
        <Key key={key} label={shift ? key.toUpperCase() : key} colors={colors} onClick={() => onKey(key)} />
      ))}
    </div>
  )
}

function Key({
  label,
  colors,
  grow,
  onClick,
}: {
  label: string
  colors: typeof lightKeys
  grow?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label === "space" ? "Space" : label}
      onClick={onClick}
      className={`h-10 rounded-[5px] text-[16px] shadow-[0_1px_0_rgba(0,0,0,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${grow ? "min-w-0 flex-1" : "min-w-0 flex-1"}`}
      style={{ background: colors.character, color: colors.ink }}
    >
      {label === "space" ? "" : label}
    </button>
  )
}

function Special({
  label,
  colors,
  onClick,
  active,
  wide,
  wider,
  children,
}: {
  label: string
  colors: typeof lightKeys
  onClick: () => void
  active?: boolean
  wide?: boolean
  wider?: boolean
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-10 items-center justify-center rounded-[5px] text-[14px] shadow-[0_1px_0_rgba(0,0,0,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${wider ? "w-14" : wide ? "w-10" : "w-10"}`}
      style={{ background: active ? colors.character : colors.special, color: colors.ink }}
    >
      {children ?? label}
    </button>
  )
}
