"use client"

import type { ReactNode } from "react"
import { Bookmark, Heart, Star } from "lucide-react"
import { LayoutGroup, motion } from "framer-motion"
import { COLLECTIONS, GENRES, SORTS, type NovelsStudio } from "@/hooks/vtn-v3/use-vtn3-novels"

export function NovelsDiscoveryShelf({ studio }: { studio: NovelsStudio }) {
  const novel = studio.activeNovel
  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-3 border-b border-[#E4E2DC] py-4">
        <button type="button" onClick={studio.continueReading} className="min-w-0 text-left">
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">CONTINUE WHERE YOU LEFT</span>
          <span className="mt-2 block text-lg font-medium">KARMA — Chapter #12</span>
          <span className="mt-1 inline-flex rounded-full bg-[#FF0D4A]/10 px-2 py-0.5 font-mono text-[10px] text-[#FF0D4A]">Thriller</span>
        </button>
        <span className="flex shrink-0 gap-2">
          <IconToggle label={studio.bookmarked ? "Remove bookmark" : "Bookmark"} pressed={studio.bookmarked} onClick={() => studio.setBookmarked(!studio.bookmarked)}>
            <Bookmark className="h-4 w-4" fill={studio.bookmarked ? "currentColor" : "none"} />
          </IconToggle>
          <IconToggle label={studio.hearted ? "Remove from favorites" : "Favorite"} pressed={studio.hearted} onClick={() => studio.setHearted(!studio.hearted)}>
            <Heart className="h-4 w-4" fill={studio.hearted ? "currentColor" : "none"} />
          </IconToggle>
        </span>
      </div>

      <div className="border-b border-[#E4E2DC] py-4">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">NEW CHAPTER RELEASE · START-UP</p>
        <p className="mt-2 font-mono text-xl tracking-tight text-[#111113] sm:text-2xl">{studio.countdownLabel}</p>
      </div>

      <LayoutGroup>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Genres">
          {GENRES.map((item) => {
            const active = studio.genre === item
            return (
              <button key={item} type="button" role="tab" aria-selected={active} onClick={() => studio.setGenre(item)} className="relative shrink-0 rounded-full px-3 py-1.5 font-mono text-[11px]">
                {active && <motion.span layoutId="reads-genre-pill" className="absolute inset-0 rounded-full bg-[#FF0D4A]" transition={{ type: "spring", stiffness: 460, damping: 34 }} />}
                <span className={`relative ${active ? "text-white" : "text-[#111113]/60"}`}>{item}</span>
              </button>
            )
          })}
        </div>
      </LayoutGroup>
      <div className="mt-3 flex flex-wrap gap-2">
        {SORTS.map((item) => (
          <button key={item} type="button" aria-pressed={studio.sort === item} onClick={() => studio.setSort(item)} className={`rounded-full border px-3 py-1 font-mono text-[10px] ${studio.sort === item ? "border-[#111113] text-[#111113]" : "border-[#E4E2DC] text-[#111113]/50"}`}>
            {item}
          </button>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-[#E4E2DC] border-y border-[#E4E2DC]">
        {studio.visibleNovels.map((item) => {
          const selected = item.id === novel.id
          const saved = studio.favorites.includes(item.id)
          return (
            <li key={item.id} className="py-3">
              <button type="button" onClick={() => studio.selectNovel(item.id)} className="w-full text-left">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={`text-base font-medium ${selected ? "text-[#FF0D4A]" : ""}`}>{item.title}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[#111113]/50">{item.rating.toFixed(1)} ★</span>
                </span>
                <span className="mt-1 block font-mono text-[10px] text-[#111113]/45">{item.genre} · {item.viewsLabel}</span>
              </button>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => studio.toggleFavorite(item.id)} className="rounded-full border border-[#E4E2DC] px-2 py-1 font-mono text-[10px]">
                  {saved ? "In Favorites" : "Add to Favorites"}
                </button>
                <label className="rounded-full border border-[#E4E2DC] px-2 py-1 font-mono text-[10px]">
                  <span className="sr-only">Add {item.title} to a collection</span>
                  <select
                    value={studio.collections[item.id] ?? ""}
                    onChange={(event) => {
                      const value = event.target.value
                      if (value === "watch-later" || value === "my-folder" || value === "slice") studio.assignCollection(value, item.id)
                    }}
                    className="bg-transparent outline-none"
                  >
                    <option value="">Add to Collection</option>
                    {COLLECTIONS.map((collection) => (
                      <option key={collection.id} value={collection.id}>{collection.label}</option>
                    ))}
                  </select>
                </label>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 border-t border-[#E4E2DC] pt-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#111113]/45">{novel.rating.toFixed(1)} ★ · {novel.ratingsLabel}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#111113]/75">{novel.synopsis}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {novel.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-[#FF0D4A]/10 px-2 py-0.5 font-mono text-[10px] text-[#FF0D4A]">{tag}</span>
          ))}
        </div>
        <div className="mt-5 space-y-3">
          {studio.reviews.map((review) => (
            <article key={review.id} className="border-t border-[#E4E2DC] pt-3">
              <p className="font-mono text-[11px]">{review.name} · {review.stars} ★</p>
              <p className="mt-1 text-sm text-[#111113]/75">{review.body}</p>
            </article>
          ))}
        </div>
        <form
          className="mt-4 border-t border-[#E4E2DC] pt-4"
          onSubmit={(event) => {
            event.preventDefault()
            studio.postReview()
          }}
        >
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#111113]/45">WRITE YOUR REVIEW</p>
          <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" role="radio" aria-checked={studio.draftStars === star} aria-label={`${star} star`} onClick={() => studio.setDraftStars(star)} className="text-[#FF0D4A]">
                <Star className="h-4 w-4" fill={star <= studio.draftStars ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
          <textarea value={studio.draftReview} onChange={(event) => studio.setDraftReview(event.target.value)} rows={2} placeholder="What did this chapter do?" className="mt-2 w-full resize-none border-b border-[#E4E2DC] bg-transparent py-2 text-sm outline-none" />
          <button type="submit" className="mt-3 rounded-full bg-[#FF0D4A] px-4 py-2 font-mono text-[11px] text-white">Post review</button>
        </form>
      </div>
    </div>
  )
}

function IconToggle({ label, pressed, onClick, children }: { label: string; pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} onClick={(event) => { event.stopPropagation(); onClick() }} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E2DC] bg-white text-[#111113]">
      {children}
    </button>
  )
}
