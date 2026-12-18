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



export const metadata = {
  title: "VoiceToNotes | Anish Varshney",
  description:
    "Deep dive into the VoiceToNotes project - From React Native MVP to native iOS/WatchOS ecosystem serving 18,000+ users.",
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
