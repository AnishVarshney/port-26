"use client"

import { MotionConfig } from "framer-motion"
import { NovelsChapterReader } from "@/components/vtn/v3/novels/NovelsChapterReader"
import { NovelsDiscoveryShelf } from "@/components/vtn/v3/novels/NovelsDiscoveryShelf"
import { NovelsRetrospectiveHeader } from "@/components/vtn/v3/novels/NovelsRetrospectiveHeader"
import { useVTN3Novels } from "@/hooks/vtn-v3/use-vtn3-novels"

export function VTN3NovelsSection() {
  const studio = useVTN3Novels()

  return (
    <MotionConfig reducedMotion="user">
      <section id="novels-ecosystem" aria-labelledby="vtn-novels-heading" className="scroll-mt-24 overflow-x-hidden bg-[#F6F5F0] text-[#111113]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
          <NovelsRetrospectiveHeader />
          <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-5">
              <NovelsDiscoveryShelf studio={studio} />
            </div>
            <div className="min-w-0 lg:col-span-7">
              <NovelsChapterReader studio={studio} />
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
