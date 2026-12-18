"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

export type NovelGenre = "All" | "Action" | "Thriller" | "Romance" | "Sci-Fi" | "Drama"
export type NovelSort = "Trending" | "Highest Rated" | "Most Viewed"
export type CollectionId = "watch-later" | "my-folder" | "slice"
export type ReaderFont = "poppins" | "serif" | "system"
export type ReadMode = "scroll" | "swipe"
export type ReaderThemeId = "white" | "parchment" | "sage" | "midnight" | "espresso"

export type ReaderTheme = {
  id: ReaderThemeId
  name: string
  background: string
  ink: string
  muted: string
  panel: string
}

export type NovelChapter = {
  id: string
  number: number
  title: string
  locked: boolean
  pages: string[]
}

export type NovelRecord = {
  id: string
  title: string
  genre: Exclude<NovelGenre, "All">
  viewsLabel: string
  views: number
  rating: number
  ratingsLabel: string
  tags: string[]
  synopsis: string
  chapters: NovelChapter[]
}

export type NovelReview = {
  id: string
  name: string
  stars: number
  body: string
}

export type ChapterComment = {
  id: string
  name: string
  body: string
  likes: number
  liked: boolean
}

export const GENRES: NovelGenre[] = ["All", "Action", "Thriller", "Romance", "Sci-Fi", "Drama"]
export const SORTS: NovelSort[] = ["Trending", "Highest Rated", "Most Viewed"]
export const COLLECTIONS: { id: CollectionId; label: string }[] = [
  { id: "watch-later", label: "Watch Later" },
  { id: "my-folder", label: "My Folder" },
  { id: "slice", label: "Slice of Life" },
]

export const READER_THEMES: readonly ReaderTheme[] = [
  { id: "white", name: "Pure White", background: "#FFFFFF", ink: "#111113", muted: "#6A6A6A", panel: "#F6F5F0" },
  { id: "parchment", name: "Warm Parchment", background: "#F7EFE2", ink: "#2C2219", muted: "#7A6556", panel: "#EFE4D2" },
  { id: "sage", name: "Soft Sage", background: "#E4F1E6", ink: "#18291C", muted: "#4E6754", panel: "#D5E6D8" },
  { id: "midnight", name: "OLED Midnight", background: "#0D0D0F", ink: "#EAEAEF", muted: "#A3A3AD", panel: "#18181C" },
  { id: "espresso", name: "Deep Espresso", background: "#231B15", ink: "#EFE6DD", muted: "#C4B2A4", panel: "#31261D" },
]

const INITIAL_REMAINING = 7 * 3600 + 23 * 60 + 48

function pages(paragraphs: string[]): string[] {
  const size = 2
  const chunks: string[] = []
  for (let index = 0; index < paragraphs.length; index += size) {
    chunks.push(paragraphs.slice(index, index + size).join("\n\n"))
  }
  return chunks
}

function chapter(number: number, title: string, locked: boolean, paragraphs: string[]): NovelChapter {
  return { id: `ch-${number}`, number, title, locked, pages: pages(paragraphs) }
}

function karmaChapters(): NovelChapter[] {
  const filler = (title: string, locked = false) =>
    chapter(0, title, locked, [
      `${title}. The room kept the hour it was given, and nobody asked it to move.`,
      "She turned the page anyway, because the next line was already waiting in the margin.",
    ]).pages
  return [
    chapter(1, "The First Debt", false, [
      "Karma arrived as a quiet ledger, not a storm. The names in it were written in a hand she recognized as her own.",
      "By morning the ink had dried, and the city pretended it had always been that careful.",
    ]),
    chapter(2, "A Borrowed Name", false, filler("A Borrowed Name")),
    chapter(3, "Glass Corridor", false, filler("Glass Corridor")),
    chapter(4, "The Unsent Letter", false, filler("The Unsent Letter")),
    chapter(5, "Night Market", false, filler("Night Market")),
    chapter(6, "Heart of Stone", false, [
      "The stone was warm from the pocket it had lived in. She set it on the table between them and waited for the room to decide who would speak.",
      "He did not reach for it. Outside, the corridor lights clicked off one by one, as if the building were counting backward.",
      "What she owed was not money. It was the sentence she had left unfinished the last time they stood in a room this quiet.",
      "When she finally said his name, the stone went cold, and the chapter she had been avoiding opened on its own.",
    ]),
    chapter(7, "After the Verdict", false, filler("After the Verdict")),
    chapter(8, "Locked Wing", true, filler("Locked Wing", true)),
    chapter(9, "The Second Ledger", true, filler("The Second Ledger", true)),
    chapter(10, "What Remains", true, filler("What Remains", true)),
  ].map((item, index) => ({ ...item, number: index + 1, id: `karma-${index + 1}` }))
}

function simpleNovel(id: string, title: string, genre: NovelRecord["genre"], views: number, viewsLabel: string, rating: number, synopsis: string, tags: string[]): NovelRecord {
  const chapters = Array.from({ length: 10 }, (_, index) => {
    const number = index + 1
    return chapter(number, number === 6 ? "Heart of Stone" : `Passage ${number}`, number >= 8, [
      `${title}, passage ${number}. The scene holds still long enough to be read aloud.`,
      "A later line arrives only after the reader chooses to turn the page.",
    ])
  }).map((item) => ({ ...item, id: `${id}-${item.number}` }))
  return { id, title, genre, views, viewsLabel, rating, ratingsLabel: "16.5k Ratings", tags, synopsis, chapters }
}

function createCatalog(): NovelRecord[] {
  return [
    simpleNovel("nevertheless", "Nevertheless", "Romance", 9800, "9.8K", 4.2, "Two people keep almost telling the truth, and the city gives them one more evening to finish the sentence.", ["Romance", "Slow burn"]),
    simpleNovel("glory", "The GLORY", "Drama", 22100, "22.1K", 4.6, "A school year becomes a ledger of small cruelties, and one student decides the last page will be hers.", ["Drama", "Revenge"]),
    {
      id: "karma",
      title: "KARMA",
      genre: "Thriller",
      views: 14600,
      viewsLabel: "14.6K",
      rating: 3.9,
      ratingsLabel: "16.5k Ratings",
      tags: ["Thriller", "Mystery"],
      synopsis: "A returned debt, a warm stone, and a chapter that refuses to stay unread. Karma keeps its accounts in rooms that go dark one light at a time.",
      chapters: karmaChapters(),
    },
    simpleNovel("study", "Study Group", "Action", 7400, "7.4K", 3.6, "A study room becomes a stakeout. The answers are in the margins, and so is the person watching the door.", ["Action", "Campus"]),
    simpleNovel("queen", "Queen of Tears", "Drama", 30100, "30.1K", 4.8, "A marriage survives a diagnosis by becoming a negotiation, then a vow, then a story other people quote.", ["Drama", "Family"]),
  ]
}

const SEED_REVIEWS: NovelReview[] = [
  { id: "r1", name: "Mina", stars: 4, body: "Chapter 6 is the one I reread. The stone does more work than the dialogue." },
  { id: "r2", name: "Chris", stars: 3, body: "The thriller tag is honest. I wanted the locked chapters sooner." },
]

const SEED_COMMENTS: ChapterComment[] = [
  { id: "c1", name: "Asha", body: "The lights going out is the real clock in this scene.", likes: 18, liked: false },
  { id: "c2", name: "Leo", body: "Read this one on parchment. The ink color finally matches the room.", likes: 7, liked: true },
]

export function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds)
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${pad(hours)} Hours : ${pad(minutes)} Min : ${pad(seconds)} Sec`
}

export function useVTN3Novels() {
  const [genre, setGenre] = useState<NovelGenre>("All")
  const [sort, setSort] = useState<NovelSort>("Trending")
  const [novels, setNovels] = useState<NovelRecord[]>(createCatalog)
  const [activeNovelId, setActiveNovelId] = useState("karma")
  const [activeChapterId, setActiveChapterId] = useState("karma-6")
  const [coins, setCoins] = useState(60)
  const [favorites, setFavorites] = useState<string[]>(["karma"])
  const [collections, setCollections] = useState<Record<string, CollectionId | null>>({ karma: "watch-later" })
  const [bookmarked, setBookmarked] = useState(true)
  const [hearted, setHearted] = useState(false)
  const [reviews, setReviews] = useState<NovelReview[]>(SEED_REVIEWS)
  const [draftStars, setDraftStars] = useState(5)
  const [draftReview, setDraftReview] = useState("")
  const [comments, setComments] = useState<ChapterComment[]>(SEED_COMMENTS)
  const [draftComment, setDraftComment] = useState("")
  const [themeId, setThemeId] = useState<ReaderThemeId>("parchment")
  const [fontSize, setFontSize] = useState(16)
  const [font, setFont] = useState<ReaderFont>("serif")
  const [readMode, setReadMode] = useState<ReadMode>("scroll")
  const [pageIndex, setPageIndex] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [collectionOpen, setCollectionOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [remaining, setRemaining] = useState(INITIAL_REMAINING)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((value) => (value > 0 ? value - 1 : 0))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const visibleNovels = useMemo(() => {
    const filtered = novels.filter((novel) => genre === "All" || novel.genre === genre)
    const sorted = [...filtered]
    if (sort === "Highest Rated") sorted.sort((a, b) => b.rating - a.rating)
    if (sort === "Most Viewed") sorted.sort((a, b) => b.views - a.views)
    return sorted
  }, [genre, novels, sort])

  const activeNovel = novels.find((novel) => novel.id === activeNovelId) ?? novels[0]
  const activeChapter = activeNovel.chapters.find((item) => item.id === activeChapterId) ?? activeNovel.chapters[5]
  const theme = READER_THEMES.find((item) => item.id === themeId) ?? READER_THEMES[0]

  const selectNovel = useCallback((id: string) => {
    const novel = novels.find((item) => item.id === id)
    if (!novel) return
    const openChapter = novel.chapters.find((item) => !item.locked) ?? novel.chapters[0]
    const preferred = novel.chapters.find((item) => item.number === 6 && !item.locked) ?? openChapter
    setActiveNovelId(id)
    setActiveChapterId(preferred.id)
    setPageIndex(0)
    setDrawerOpen(false)
    setMenuOpen(false)
  }, [novels])

  const selectChapter = useCallback((chapterId: string) => {
    const novel = novels.find((item) => item.id === activeNovelId)
    const next = novel?.chapters.find((item) => item.id === chapterId)
    if (!next) return
    if (next.locked) {
      if (coins < 20) {
        setNotice("Not enough coins to open this chapter.")
        return
      }
      setCoins((value) => value - 20)
      setNovels((current) => current.map((item) => item.id !== activeNovelId ? item : {
        ...item,
        chapters: item.chapters.map((chapterItem) => chapterItem.id === chapterId ? { ...chapterItem, locked: false } : chapterItem),
      }))
      setNotice("Chapter unlocked for 20 coins.")
    }
    setActiveChapterId(chapterId)
    setPageIndex(0)
    setDrawerOpen(false)
  }, [activeNovelId, coins, novels])

  const toggleFavorite = useCallback((id?: string) => {
    const target = id ?? activeNovelId
    setFavorites((current) => current.includes(target) ? current.filter((item) => item !== target) : [...current, target])
  }, [activeNovelId])

  const assignCollection = useCallback((collection: CollectionId, id?: string) => {
    const target = id ?? activeNovelId
    setCollections((current) => ({ ...current, [target]: current[target] === collection ? null : collection }))
    setCollectionOpen(false)
    setMenuOpen(false)
  }, [activeNovelId])

  const postReview = useCallback(() => {
    const body = draftReview.trim()
    if (!body) return
    setReviews((current) => [{ id: `review-${current.length + 1}`, name: "You", stars: draftStars, body }, ...current])
    setDraftReview("")
  }, [draftReview, draftStars])

  const postComment = useCallback(() => {
    const body = draftComment.trim()
    if (!body) return
    setComments((current) => [...current, { id: `comment-${current.length + 1}`, name: "You", body, likes: 0, liked: false }])
    setDraftComment("")
  }, [draftComment])

  const toggleLike = useCallback((id: string) => {
    setComments((current) => current.map((comment) => {
      if (comment.id !== id) return comment
      const liked = !comment.liked
      return { ...comment, liked, likes: comment.likes + (liked ? 1 : -1) }
    }))
  }, [])

  const continueReading = useCallback(() => {
    selectNovel("karma")
    setActiveChapterId("karma-6")
    setPageIndex(0)
  }, [selectNovel])

  return {
    genre,
    setGenre,
    sort,
    setSort,
    visibleNovels,
    activeNovel,
    activeChapter,
    coins,
    favorites,
    collections,
    bookmarked,
    setBookmarked,
    hearted,
    setHearted,
    reviews,
    draftStars,
    setDraftStars,
    draftReview,
    setDraftReview,
    comments,
    draftComment,
    setDraftComment,
    theme,
    setThemeId,
    fontSize,
    setFontSize,
    font,
    setFont,
    readMode,
    setReadMode,
    pageIndex,
    setPageIndex,
    drawerOpen,
    setDrawerOpen,
    menuOpen,
    setMenuOpen,
    commentsOpen,
    setCommentsOpen,
    collectionOpen,
    setCollectionOpen,
    notice,
    remaining,
    countdownLabel: formatCountdown(remaining),
    selectNovel,
    selectChapter,
    toggleFavorite,
    assignCollection,
    postReview,
    postComment,
    toggleLike,
    continueReading,
    shareChapter: () => setNotice("Share sheet ready for this chapter."),
  }
}

export type NovelsStudio = ReturnType<typeof useVTN3Novels>
