import type { Metadata } from "next"
import { FooterSection } from "@/components/footer-section"
import { VTNHeroSection } from "@/components/vtn/vtn-hero-section"
import { VTNJourneySection } from "@/components/vtn/vtn-journey-section"
import { VTNNativeRewriteSection } from "@/components/vtn/vtn-native-rewrite-section"
import { VTNSystemOrchestrationSection } from "@/components/vtn/vtn-system-orchestration-section"
import { VTN3InfrastructureSection } from "@/components/vtn/v3/VTN3InfrastructureSection"
import { VTN3ProductStudioSection } from "@/components/vtn/v3/VTN3ProductStudioSection"
import { VTN3DeepSystemsSection } from "@/components/vtn/v3/VTN3DeepSystemsSection"
import { VTN3NovelsSection } from "@/components/vtn/v3/novels/VTN3NovelsSection"
import { VTN3AudioStudioSection } from "@/components/vtn/v3/VTN3AudioStudioSection"
import { VTNChapterRail } from "@/components/vtn/v3/VTNChapterRail"



export const metadata: Metadata = {
  title: "VoiceToNotes | Anish Varshney",
  description:
    "VoiceToNotes, from a React Native MVP to a native iOS and WatchOS app for 18,000+ people. The case study covers the v3.0 platform hardening, the live product sandbox, the READS novel ecosystem, and the multi-voice audio studio.",
  openGraph: {
    title: "VoiceToNotes | Anish Varshney",
    description:
      "Native rewrite, v3.0 hardening, a live product sandbox, the READS novel ecosystem, and a multi-voice audio studio.",
    type: "article",
  },
}

export default function VTNPage() {
  return (
    <main className="min-h-screen bg-[#050505]">
      <VTNChapterRail />
      <VTNHeroSection />
      <div id="phase-01" className="scroll-mt-24">
        <VTNJourneySection />
      </div>
      <div id="phase-03" className="scroll-mt-24">
        <VTNNativeRewriteSection />
      </div>
      <div id="phase-04" className="scroll-mt-24">
        <VTNSystemOrchestrationSection />
      </div>
      <div id="vol-2" className="scroll-mt-24">
        <VTN3InfrastructureSection />
      </div>
      <div id="v3-studio" className="scroll-mt-24">
        <VTN3ProductStudioSection />
      </div>
      <div id="deep-systems" className="scroll-mt-24">
        <VTN3DeepSystemsSection />
      </div>
      <VTN3NovelsSection />
      <VTN3AudioStudioSection />
      <FooterSection/>
    </main>
  )
}
