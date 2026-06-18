// Walrus blob storage helpers — store/read creator policy manifests
const WALRUS_PUBLISHER = "https://publisher.walrus-testnet.walrus.space"

export interface CreatorPolicyManifest {
  name: string
  description: string
  collection: string
  policies: PolicyRule[]
  createdAt: string
  version: string
}

export interface PolicyRule {
  type: "royalty" | "min_price" | "whitelist" | "lockup" | "bundle"
  label: string
  value: string
  enabled: boolean
}

export async function storeManifest(
  manifest: CreatorPolicyManifest,
): Promise<string | null> {
  try {
    const resp = await fetch(`${WALRUS_PUBLISHER}/v1/blobs?epochs=1`, {
      method: "PUT",
      body: JSON.stringify(manifest),
      headers: { "Content-Type": "application/json" },
    })
    if (!resp.ok) return null
    const data = (await resp.json()) as { newlyCreated?: { blobObject?: { id: string } } }
    return data.newlyCreated?.blobObject?.id ?? null
  } catch {
    return null
  }
}

export async function readManifest(
  blobId: string,
): Promise<CreatorPolicyManifest | null> {
  try {
    const resp = await fetch(
      `https://aggregator.walrus-testnet.walrus.space/v1/blobs/${blobId}`,
    )
    if (!resp.ok) return null
    return (await resp.json()) as CreatorPolicyManifest
  } catch {
    return null
  }
}
