const COLUMNS = [
  {
    index: "01",
    title: "What Was Built",
    body: "A discovery feed, a category and sort engine, coin-gated chapters, collections, ratings and reviews, and a five-theme reader that stays out of the way.",
  },
  {
    index: "02",
    title: "Product Signal",
    body: "People opened VoiceToNotes to capture and listen. Long-form fiction browsing never became the job they launched the app to finish.",
  },
  {
    index: "03",
    title: "Architectural Payoff",
    body: "Chapter segmentation, custom type and theme rendering, and the scroll state in this reader became the foundation for the audio studio that follows.",
  },
]

export function NovelsRetrospectiveHeader() {
  return (
    <header>
      <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#111113]/55">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF0D4A] opacity-70" />
          <span className="relative h-2 w-2 rounded-full bg-[#FF0D4A]" />
        </span>
        VOLUME_III // PHASE_08 · READS_ECOSYSTEM
      </p>
      <h2 id="vtn-novels-heading" className="mt-6 max-w-4xl text-4xl font-medium tracking-tight sm:text-6xl">
        READS tried to make VoiceToNotes a place people stayed to read.
      </h2>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#111113]/70 sm:text-lg">
        The bet was a second face for the product: a catalog, a chapter economy, and a distraction-free reader beside the voice tools. Discovery never matched the intent people brought to the app. The rendering work did. The same chapter boundaries, type controls, and reading modes are what the multi-voice studio uses next.
      </p>
      <div className="mt-10 grid border-y border-[#E4E2DC] sm:grid-cols-3">
        {COLUMNS.map((column, index) => (
          <article key={column.index} className={`py-6 sm:px-6 sm:py-8 ${index > 0 ? "border-t border-[#E4E2DC] sm:border-t-0 sm:border-l" : "sm:pl-0"}`}>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#FF0D4A]">{column.index}</p>
            <h3 className="mt-3 text-lg font-medium">{column.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#111113]/70">{column.body}</p>
          </article>
        ))}
      </div>
    </header>
  )
}
