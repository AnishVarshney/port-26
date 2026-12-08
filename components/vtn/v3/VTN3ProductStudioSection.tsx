"use client"

import { BrandEvolutionHeader } from "@/components/vtn/v3/BrandEvolutionHeader"
import { LiveFlowInspector } from "@/components/vtn/v3/LiveFlowInspector"
import { VTN3PhoneFrame } from "@/components/vtn/v3/phone/VTN3PhoneFrame"
import { useVTN3AppStore } from "@/hooks/vtn-v3/use-vtn3-app-store"

export function VTN3ProductStudioSection() {
  const store = useVTN3AppStore()

  return (
    <section aria-labelledby="vtn3-product-heading" className="overflow-x-hidden bg-[#070709] text-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <BrandEvolutionHeader />
        <div className="mt-16 grid items-start gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <VTN3PhoneFrame store={store} />
          </div>
          <div className="lg:col-span-5">
            <LiveFlowInspector store={store} />
          </div>
        </div>
      </div>
    </section>
  )
}
