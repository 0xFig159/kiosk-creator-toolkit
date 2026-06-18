// In-memory store for workspace/collection/policy state.
// Swap to indexedDB or server persistence when needed.
// ponytail: simple Map store, upgrade to D1/KV when multi-session needed.

export interface Workspace {
  id: string
  name: string
  description: string
  createdAt: string
}

export interface CollectionProfile {
  id: string
  workspaceId: string
  name: string
  description: string
  collectionAddress: string
  policies: PolicyConfig[]
  manifestBlobId?: string
}

export interface PolicyConfig {
  id: string
  type: "royalty" | "min_price" | "whitelist" | "lockup" | "bundle"
  label: string
  value: string
  enabled: boolean
}

const workspaces = new Map<string, Workspace>()
const collections = new Map<string, CollectionProfile>()

let wkId = 0
let colId = 0

export function createWorkspace(name: string, desc: string): Workspace {
  const w: Workspace = {
    id: `ws_${++wkId}`,
    name,
    description: desc,
    createdAt: new Date().toISOString(),
  }
  workspaces.set(w.id, w)
  return w
}

export function listWorkspaces(): Workspace[] {
  return [...workspaces.values()]
}

export function getWorkspace(id: string): Workspace | undefined {
  return workspaces.get(id)
}

export function createCollection(
  wsId: string,
  name: string,
  desc: string,
  addr: string,
): CollectionProfile {
  const c: CollectionProfile = {
    id: `col_${++colId}`,
    workspaceId: wsId,
    name,
    description: desc,
    collectionAddress: addr,
    policies: [],
  }
  collections.set(c.id, c)
  return c
}

export function listCollections(wsId: string): CollectionProfile[] {
  return [...collections.values()].filter((c) => c.workspaceId === wsId)
}

export function getCollection(id: string): CollectionProfile | undefined {
  return collections.get(id)
}

export function updatePolicies(
  colId: string,
  policies: PolicyConfig[],
): CollectionProfile | undefined {
  const c = collections.get(colId)
  if (!c) return
  c.policies = policies
  collections.set(colId, c)
  return c
}

export function setManifestBlobId(
  colId: string,
  blobId: string,
): CollectionProfile | undefined {
  const c = collections.get(colId)
  if (!c) return
  c.manifestBlobId = blobId
  collections.set(colId, c)
  return c
}
