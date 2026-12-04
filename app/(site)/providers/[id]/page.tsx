import type { Metadata } from "next"

import { ProviderProfile } from "@/components/site/provider-profile"
import { SEED_PROVIDERS, serviceOf } from "@/lib/hs-data"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const p = SEED_PROVIDERS.find((x) => x.id === id)
  return { title: p ? `${p.name}, ${serviceOf(p.serviceId).name.toLowerCase()} pro in ${p.city}` : "Pro profile" }
}

export default async function ProviderPage({ params }: { params: Promise<{ id: string }> }) {
  return <ProviderProfile id={(await params).id} />
}
