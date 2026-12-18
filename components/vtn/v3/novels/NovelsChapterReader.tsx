"use client"

import { Poppins } from "next/font/google"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, Heart, Lock, Menu, MessageCircle, MoreHorizontal, X } from "lucide-react"
import { READER_THEMES, type NovelsStudio, type ReaderFont } from "@/hooks/vtn-v3/use-vtn3-novels"

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"] })

const FONTS: { id: ReaderFont; label: string; className: string }[] = [
  { id: "poppins", label: "Sans / Poppins", className: poppins.className },
  { id: "serif", label: "Editorial Serif", className: "font-serif" },
  { id: "system", label: "Clean System", className: "font-sans" },
]

export function NovelsChapterReader({ studio }: { studio: NovelsStudio }) {
  const theme = studio.theme
  const chapter = studio.activeChapter
  const fontClass = FONTS.find((item) => item.id === studio.font)?.className ?? "font-serif"
  const pageCount = chapter.pages.length
  const page = chapter.pages[Math.min(studio.pageIndex, pageCount - 1)] ?? ""

  return (
    <div className="relative min-h-[640px] overflow-hidden rounded-[28px] border border-[#E4E2DC]" style={{ background: theme.background, color: theme.ink }}>
      <div className="flex items-center gap-2 border-b px-3 py-3 sm:px-5" style={{ borderColor: `${theme.ink}14` }}>
        <button type="button" aria-label="Novel info" onClick={() => studio.setDrawerOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: theme.panel }}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{studio.activeNovel.title}</p>
          <p className="truncate font-mono text-[10px]" style={{ color: theme.muted }}>Chapter {chapter.number} · {chapter.title}</p>
        </div>
        <button type="button" aria-label="More" aria-expanded={studio.menuOpen} onClick={() => studio.setMenuOpen(!studio.menuOpen)} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: theme.panel }}>
          <MoreHorizontal className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Chapters" aria-expanded={studio.drawerOpen} onClick={() => studio.setDrawerOpen(!studio.drawerOpen)} className="flex h-9 items-center gap-1 rounded-full px-3 font-mono text-[11px]" style={{ background: theme.panel }}>
          <Menu className="h-3.5 w-3.5" />
          Chapters
        </button>
      </div>

      {studio.menuOpen && (
        <div className="absolute right-3 top-16 z-20 w-52 rounded-2xl border p-2 shadow-sm" style={{ background: theme.panel, borderColor: `${theme.ink}14`, color: theme.ink }}>
          <MenuButton label={studio.favorites.includes(studio.activeNovel.id) ? "In Favorites" : "Add to Favorites"} onClick={() => { studio.toggleFavorite(); studio.setMenuOpen(false) }} />
          <MenuButton label="Add to Collection" onClick={() => studio.setCollectionOpen(!studio.collectionOpen)} />
          {studio.collectionOpen && (
            <div className="px-2 pb-1">
              {["watch-later", "my-folder", "slice"].map((id) => (
                <button key={id} type="button" onClick={() => studio.assignCollection(id as "watch-later" | "my-folder" | "slice")} className="block w-full rounded-lg px-2 py-1.5 text-left text-sm">
                  {id === "watch-later" ? "Watch Later" : id === "my-folder" ? "My Folder" : "Slice of Life"}
                </button>
              ))}
            </div>
          )}
          <MenuButton label="Share" onClick={() => { studio.shareChapter(); studio.setMenuOpen(false) }} />
        </div>
      )}

      <AnimatePresence>
        {studio.drawerOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="absolute inset-y-0 left-0 z-30 flex w-[min(280px,86%)] flex-col border-r"
            style={{ background: theme.background, borderColor: `${theme.ink}14`, color: theme.ink }}
          >
            <div className="flex items-center justify-between px-4 py-4">
              <div>
                <p className="text-base font-medium">Chapters</p>
                <p className="font-mono text-[10px]" style={{ color: theme.muted }}>{studio.coins} coins</p>
              </div>
              <button type="button" aria-label="Close chapters" onClick={() => studio.setDrawerOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {studio.activeNovel.chapters.map((item) => {
                const active = item.id === chapter.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => studio.selectChapter(item.id)}
                      className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm"
                      style={{ background: active ? "#FFE8EE" : "transparent", color: active ? "#111113" : theme.ink }}
                    >
                      <span className="min-w-0 truncate">{item.number}. {item.title}</span>
                      {item.locked && (
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px]" style={{ color: active ? "#9A3048" : theme.muted }}>
                          <Lock className="h-3 w-3" />
                          20 coins
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className={`px-5 py-6 sm:px-8 ${fontClass}`} style={{ fontSize: studio.fontSize, lineHeight: 1.65 }}>
        {studio.readMode === "scroll" ? (
          <div className="space-y-5">
            {chapter.pages.map((block, index) => (
              <p key={index} className="whitespace-pre-wrap">{block}</p>
            ))}
          </div>
        ) : (
          <div>
            <p className="whitespace-pre-wrap">{page}</p>
            <div className="mt-8 flex items-center justify-between font-mono text-[11px]" style={{ color: theme.muted }}>
              <button type="button" onClick={() => studio.setPageIndex(Math.max(0, studio.pageIndex - 1))} disabled={studio.pageIndex === 0} className="disabled:opacity-30">Previous</button>
              <span>{studio.pageIndex + 1} / {pageCount}</span>
              <button type="button" onClick={() => studio.setPageIndex(Math.min(pageCount - 1, studio.pageIndex + 1))} disabled={studio.pageIndex >= pageCount - 1} className="disabled:opacity-30">Next</button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t px-3 py-3 sm:px-5" style={{ borderColor: `${theme.ink}14`, background: theme.panel }}>
        <div className="flex flex-wrap items-center gap-2">
          {READER_THEMES.map((item) => (
            <button key={item.id} type="button" aria-label={item.name} aria-pressed={theme.id === item.id} onClick={() => studio.setThemeId(item.id)} className="h-7 w-7 rounded-full border" style={{ background: item.background, borderColor: theme.id === item.id ? "#FF0D4A" : item.ink }} />
          ))}
          <label className="ml-auto flex min-w-0 items-center gap-2 font-mono text-[10px]" style={{ color: theme.muted }}>
            {studio.fontSize}px
            <input aria-label="Font size" type="range" min={13} max={20} value={studio.fontSize} onChange={(event) => studio.setFontSize(Number(event.target.value))} className="w-20 accent-[#FF0D4A]" />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {FONTS.map((item) => (
            <button key={item.id} type="button" aria-pressed={studio.font === item.id} onClick={() => studio.setFont(item.id)} className="rounded-full border px-2.5 py-1 font-mono text-[10px]" style={{ borderColor: studio.font === item.id ? theme.ink : `${theme.ink}33` }}>
              {item.label}
            </button>
          ))}
          <button type="button" aria-pressed={studio.readMode === "scroll"} onClick={() => studio.setReadMode("scroll")} className="rounded-full border px-2.5 py-1 font-mono text-[10px]" style={{ borderColor: studio.readMode === "scroll" ? theme.ink : `${theme.ink}33` }}>Scroll</button>
          <button type="button" aria-pressed={studio.readMode === "swipe"} onClick={() => studio.setReadMode("swipe")} className="rounded-full border px-2.5 py-1 font-mono text-[10px]" style={{ borderColor: studio.readMode === "swipe" ? theme.ink : `${theme.ink}33` }}>Swipe</button>
          <button type="button" onClick={() => studio.setCommentsOpen(!studio.commentsOpen)} className="ml-auto inline-flex items-center gap-1 font-mono text-[10px]">
            <MessageCircle className="h-3.5 w-3.5" />
            Comments
          </button>
        </div>
        {studio.notice && <p className="mt-2 font-mono text-[10px]" style={{ color: theme.muted }}>{studio.notice}</p>}
      </div>

      <AnimatePresence>
        {studio.commentsOpen && (
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-x-0 bottom-0 z-20 max-h-[70%] overflow-y-auto rounded-t-[24px] border-t px-4 py-4" style={{ background: theme.panel, color: theme.ink, borderColor: `${theme.ink}14` }}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Comments</p>
              <button type="button" aria-label="Close comments" onClick={() => studio.setCommentsOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <ul className="mt-3 space-y-3">
              {studio.comments.map((comment) => (
                <li key={comment.id} className="border-t pt-3" style={{ borderColor: `${theme.ink}14` }}>
                  <p className="text-sm font-medium">{comment.name}</p>
                  <p className="mt-1 text-sm" style={{ color: theme.muted }}>{comment.body}</p>
                  <button type="button" onClick={() => studio.toggleLike(comment.id)} className="mt-2 inline-flex items-center gap-1 font-mono text-[10px]" aria-pressed={comment.liked}>
                    <Heart className="h-3 w-3" fill={comment.liked ? "#FF0D4A" : "none"} color={comment.liked ? "#FF0D4A" : "currentColor"} />
                    {comment.likes}
                  </button>
                </li>
              ))}
            </ul>
            <form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); studio.postComment() }}>
              <input value={studio.draftComment} onChange={(event) => studio.setDraftComment(event.target.value)} placeholder="Add a comment" className="min-w-0 flex-1 rounded-full border bg-transparent px-3 py-2 text-sm outline-none" style={{ borderColor: `${theme.ink}22` }} />
              <button type="submit" className="rounded-full bg-[#FF0D4A] px-3 py-2 font-mono text-[11px] text-white">Post</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="block w-full rounded-xl px-3 py-2 text-left text-sm">{label}</button>
}
