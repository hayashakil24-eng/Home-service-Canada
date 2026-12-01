import { ProviderDetail } from "./provider-detail"

export default async function ProviderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProviderDetail id={id} />
}
