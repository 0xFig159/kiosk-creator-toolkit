import { createFileRoute, Link } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  FileJson,
  ExternalLink,
} from "lucide-react"
import { toast } from "sonner"
import {
  getCollection,
  updatePolicies,
  setManifestBlobId,
  type CollectionProfile,
  type PolicyConfig,
} from "@/lib/store"
import { storeManifest, type CreatorPolicyManifest } from "@/lib/walrus"

export const Route = createFileRoute("/collections/$id")({
  component: CollectionDetail,
})

const POLICY_TYPES = [
  { value: "royalty", label: "版税 (Royalty)" },
  { value: "min_price", label: "最低价 (Min Price)" },
  { value: "whitelist", label: "白名单 (Whitelist)" },
  { value: "lockup", label: "锁定期 (Lockup)" },
  { value: "bundle", label: "Bundle Sale" },
] as const

function CollectionDetail() {
  const { id } = Route.useParams()
  const [col, setCol] = useState<CollectionProfile | undefined>()
  const [policies, setPolicies] = useState<PolicyConfig[]>([])
  const [publishing, setPublishing] = useState(false)
  const [activeTab, setActiveTab] = useState("rules")
  let pid = 0

  useEffect(() => {
    const c = getCollection(id)
    setCol(c)
    if (c) setPolicies(c.policies)
  }, [id])

  function addPolicy() {
    const p: PolicyConfig = {
      id: `pol_${Date.now()}_${++pid}`,
      type: "royalty",
      label: "",
      value: "",
      enabled: true,
    }
    setPolicies([...policies, p])
  }

  function removePolicy(polId: string) {
    setPolicies(policies.filter((p) => p.id !== polId))
  }

  function updatePolicy(polId: string, field: keyof PolicyConfig, val: string | boolean) {
    setPolicies(
      policies.map((p) => (p.id === polId ? { ...p, [field]: val } : p)),
    )
  }

  function savePolicies() {
    if (!col) return
    updatePolicies(col.id, policies)
    setCol(getCollection(col.id))
    toast.success("策略已保存")
  }

  async function publishManifest() {
    if (!col) return
    setPublishing(true)
    try {
      const manifest: CreatorPolicyManifest = {
        name: col.name,
        description: col.description,
        collection: col.collectionAddress,
        policies: policies
          .filter((p) => p.enabled)
          .map((p) => ({
            type: p.type,
            label: p.label || p.type,
            value: p.value,
            enabled: p.enabled,
          })),
        createdAt: new Date().toISOString(),
        version: "1.0.0",
      }
      const blobId = await storeManifest(manifest)
      if (blobId) {
        setManifestBlobId(col.id, blobId)
        setCol(getCollection(col.id))
        toast.success(`Manifest 已发布到 Walrus! Blob ID: ${blobId.slice(0, 16)}...`)
      } else {
        toast.error("发布失败，请检查网络连接")
      }
    } catch {
      toast.error("发布失败")
    } finally {
      setPublishing(false)
    }
  }

  if (!col) {
    return (
      <main className="demo-page demo-center">
        <p className="text-[var(--sea-ink-soft)]">集合未找到</p>
      </main>
    )
  }

  return (
    <main className="demo-page">
      <Link
        to="/workspaces/$id"
        params={{ id: col.workspaceId }}
        className="mb-6 inline-flex items-center gap-1 text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
      >
        <ArrowLeft className="h-4 w-4" /> 返回工作区
      </Link>

      <div className="rise-in mb-8">
        <p className="island-kicker mb-1">Collection Profile</p>
        <h1 className="demo-title mb-2">{col.name}</h1>
        {col.description && (
          <p className="text-[var(--sea-ink-soft)]">{col.description}</p>
        )}
        {col.collectionAddress && (
          <p className="mt-2 text-xs text-[var(--sea-ink-soft)] font-mono">
            {col.collectionAddress}
          </p>
        )}
        {col.manifestBlobId && (
          <Badge variant="outline" className="mt-2 gap-1">
            <ExternalLink className="h-3 w-3" />
            Manifest: {col.manifestBlobId.slice(0, 16)}...
          </Badge>
        )}
      </div>

      <Separator className="mb-6" />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="rules">转售规则</TabsTrigger>
          <TabsTrigger value="manifest">Policy Manifest</TabsTrigger>
          <TabsTrigger value="preview">买家预览</TabsTrigger>
        </TabsList>

        {/* Policy Rules Tab */}
        <TabsContent value="rules" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="demo-section-title">配置 Transfer Policy 规则</h2>
            <Button size="sm" onClick={addPolicy}>
              <Plus className="mr-1 h-4 w-4" /> 添加规则
            </Button>
          </div>

          {policies.length === 0 ? (
            <Card className="demo-panel flex flex-col items-center py-12">
              <p className="text-[var(--sea-ink-soft)] mb-4">
                尚未配置策略。添加版税、最低价、白名单等规则。
              </p>
              <Button variant="outline" onClick={addPolicy}>
                <Plus className="mr-1 h-4 w-4" /> 添加第一条规则
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {policies.map((p, i) => (
                <Card key={p.id} className="demo-panel">
                  <CardContent className="p-4">
                    <div className="flex flex-wrap items-start gap-4">
                      {/* Enabled toggle */}
                      <div className="flex items-center gap-2 pt-1">
                        <Switch
                          checked={p.enabled}
                          onCheckedChange={(v) => updatePolicy(p.id, "enabled", v)}
                        />
                        <span className="text-xs text-[var(--sea-ink-soft)]">
                          {p.enabled ? "已启用" : "已禁用"}
                        </span>
                      </div>

                      {/* Type select */}
                      <div className="flex-1 min-w-[160px]">
                        <Label className="text-xs">规则类型</Label>
                        <Select
                          value={p.type}
                          onValueChange={(v) =>
                            updatePolicy(p.id, "type", v)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {POLICY_TYPES.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Label */}
                      <div className="flex-1 min-w-[140px]">
                        <Label className="text-xs">标签</Label>
                        <Input
                          placeholder="例如：10% 创作者版税"
                          value={p.label}
                          onChange={(e) =>
                            updatePolicy(p.id, "label", e.target.value)
                          }
                        />
                      </div>

                      {/* Value */}
                      <div className="flex-1 min-w-[120px]">
                        <Label className="text-xs">值</Label>
                        <Input
                          placeholder="例如：1000, 0x..."
                          value={p.value}
                          onChange={(e) =>
                            updatePolicy(p.id, "value", e.target.value)
                          }
                        />
                      </div>

                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="mt-5 text-destructive"
                        onClick={() => removePolicy(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>

                      {/* Rule description */}
                      {p.type === "royalty" && (
                        <p className="w-full text-xs text-[var(--sea-ink-soft)]">
                          卖家每次转售时，创作者收取一定比例的版税。
                        </p>
                      )}
                      {p.type === "min_price" && (
                        <p className="w-full text-xs text-[var(--sea-ink-soft)]">
                          设置该集合资产的最低转售价格。
                        </p>
                      )}
                      {p.type === "whitelist" && (
                        <p className="w-full text-xs text-[var(--sea-ink-soft)]">
                          限制只有白名单地址可以购买或转让资产。
                        </p>
                      )}
                      {p.type === "lockup" && (
                        <p className="w-full text-xs text-[var(--sea-ink-soft)]">
                          购买后需经过锁定期才能再次转让。
                        </p>
                      )}
                      {p.type === "bundle" && (
                        <p className="w-full text-xs text-[var(--sea-ink-soft)]">
                          资产必须打包为 Bundle 才能转让。
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={savePolicies} size="lg">
              保存规则
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={publishManifest}
              disabled={publishing || policies.filter((p) => p.enabled).length === 0}
            >
              <Upload className="mr-1 h-4 w-4" />
              {publishing ? "发布中..." : "发布到 Walrus"}
            </Button>
          </div>
        </TabsContent>

        {/* Manifest Tab */}
        <TabsContent value="manifest" className="space-y-4">
          <Card className="demo-panel">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileJson className="h-5 w-5" />
                Policy Manifest
              </CardTitle>
              <CardDescription>
                Creator policy manifest 保存到 Walrus 后的配置摘要
              </CardDescription>
            </CardHeader>
            <CardContent>
              {col.manifestBlobId ? (
                <div className="space-y-3">
                  <div className="demo-code-block text-xs font-mono whitespace-pre-wrap">
                    {JSON.stringify(
                      {
                        name: col.name,
                        collection: col.collectionAddress,
                        policies: policies
                          .filter((p) => p.enabled)
                          .map((p) => ({
                            type: p.type,
                            label: p.label || p.type,
                            value: p.value,
                          })),
                        blobId: col.manifestBlobId,
                      },
                      null,
                      2,
                    )}
                  </div>
                  <p className="text-xs text-[var(--sea-ink-soft)]">
                    Walrus Blob ID: {col.manifestBlobId}
                  </p>
                </div>
              ) : (
                <p className="text-[var(--sea-ink-soft)]">
                  尚未发布 Manifest。在"转售规则"标签页配置规则后，点击"发布到 Walrus"。
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-4">
          <Card className="demo-panel">
            <CardHeader>
              <CardTitle className="text-base">买家预览</CardTitle>
              <CardDescription>
                买家在查看该集合资产时将看到的流转约束说明
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {policies.filter((p) => p.enabled).length === 0 ? (
                  <p className="text-[var(--sea-ink-soft)]">
                    暂无可展示的规则。请先配置并启用转售规则。
                  </p>
                ) : (
                  policies
                    .filter((p) => p.enabled)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="demo-list-item flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {p.label || POLICY_TYPES.find((t) => t.value === p.type)?.label}
                          </p>
                          <p className="text-xs text-[var(--sea-ink-soft)]">
                            {p.type === "royalty" && "转售时创作者收取版税"}
                            {p.type === "min_price" && "最低转售价格限制"}
                            {p.type === "whitelist" && "仅白名单地址可交易"}
                            {p.type === "lockup" && "购买后有锁定期"}
                            {p.type === "bundle" && "须以 Bundle 形式转让"}
                          </p>
                        </div>
                        <Badge>{p.value}</Badge>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
