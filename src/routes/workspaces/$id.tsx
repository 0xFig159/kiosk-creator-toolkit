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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, ArrowLeft, Package } from "lucide-react"
import { toast } from "sonner"
import {
  getWorkspace,
  createCollection,
  listCollections,
  type Workspace,
  type CollectionProfile,
} from "@/lib/store"

export const Route = createFileRoute("/workspaces/$id")({
  component: WorkspaceDetail,
})

function WorkspaceDetail() {
  const { id } = Route.useParams()
  const [ws, setWs] = useState<Workspace | undefined>()
  const [collections, setCollections] = useState<CollectionProfile[]>([])
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [desc, setDesc] = useState("")
  const [addr, setAddr] = useState("")

  useEffect(() => {
    setWs(getWorkspace(id))
    setCollections(listCollections(id))
  }, [id])

  function handleCreate() {
    if (!name.trim()) return
    const c = createCollection(id, name.trim(), desc.trim(), addr.trim())
    setCollections(listCollections(id))
    setName("")
    setDesc("")
    setAddr("")
    setOpen(false)
    toast.success(`集合 "${c.name}" 已创建`)
  }

  if (!ws) {
    return (
      <main className="demo-page demo-center">
        <p className="text-[var(--sea-ink-soft)]">工作区未找到</p>
      </main>
    )
  }

  return (
    <main className="demo-page">
      {/* Back + Header */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)]"
      >
        <ArrowLeft className="h-4 w-4" /> 返回工作区列表
      </Link>

      <div className="rise-in mb-8">
        <p className="island-kicker mb-1">Workspace</p>
        <h1 className="demo-title mb-2">{ws.name}</h1>
        {ws.description && (
          <p className="text-[var(--sea-ink-soft)]">{ws.description}</p>
        )}
      </div>

      <Separator className="mb-6" />

      {/* Collections */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="demo-section-title">Collection 配置</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-1 h-4 w-4" />
              添加 Collection
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>配置 Collection Profile</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="col-name">集合名称</Label>
                <Input id="col-name" placeholder="例如：My Genesis Collection" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="col-desc">描述</Label>
                <Input id="col-desc" placeholder="描述这个集合..." value={desc} onChange={(e) => setDesc(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="col-addr">Collection 地址</Label>
                <Input id="col-addr" placeholder="0x..." value={addr} onChange={(e) => setAddr(e.target.value)} />
              </div>
              <Button onClick={handleCreate} className="w-full">添加</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {collections.length === 0 ? (
        <Card className="demo-panel flex flex-col items-center py-16">
          <Package className="mb-4 h-12 w-12 text-[var(--sea-ink-soft)]" />
          <p className="text-[var(--sea-ink-soft)]">还没有集合，点击上方按钮添加</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {collections.map((col) => (
            <Link
              key={col.id}
              to="/collections/$id"
              params={{ id: col.id }}
              className="block no-underline"
            >
              <Card className="feature-card cursor-pointer rounded-2xl p-5 transition">
                <CardHeader className="p-0 pb-3">
                  <CardTitle className="text-lg">{col.name}</CardTitle>
                  {col.description && (
                    <CardDescription>{col.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
                    <Badge variant="secondary">
                      {col.policies.length} 条规则
                    </Badge>
                    {col.manifestBlobId && (
                      <Badge variant="outline">已发布</Badge>
                    )}
                  </div>
                  {col.collectionAddress && (
                    <p className="text-xs text-[var(--sea-ink-soft)] font-mono truncate">
                      {col.collectionAddress}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
