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
import { Plus, FolderKanban, FileJson, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import {
  createWorkspace,
  listWorkspaces,
  listCollections,
  type Workspace,
  type CollectionProfile,
} from "@/lib/store"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [collections, setCollections] = useState<Map<string, CollectionProfile[]>>(new Map())
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [desc, setDesc] = useState("")

  useEffect(() => {
    setWorkspaces(listWorkspaces())
  }, [])

  function handleCreate() {
    if (!name.trim()) return
    const w = createWorkspace(name.trim(), desc.trim())
    setWorkspaces(listWorkspaces())
    setName("")
    setDesc("")
    setOpen(false)
    toast.success(`工作区 "${w.name}" 已创建`)
  }

  return (
    <main className="demo-page">
      {/* Hero */}
      <div className="rise-in mb-10">
        <p className="island-kicker mb-2">Sui Overflow 2026</p>
        <h1 className="demo-title mb-4">Kiosk Creator Toolkit</h1>
        <p className="max-w-2xl text-[var(--sea-ink-soft)]">
          面向创作者和游戏资产发行方的 Sui Kiosk 管理工具。
          配置转售规则、版税、白名单、bundle sale 和 transfer policy，
          而不是重新做一个 NFT marketplace。
        </p>
      </div>

      {/* Workspaces */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="demo-section-title">我的工作区</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-1 h-4 w-4" />
              创建工作区
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>创建 Creator Workspace</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ws-name">工作区名称</Label>
                <Input
                  id="ws-name"
                  placeholder="例如：My NFT Studio"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ws-desc">描述</Label>
                <Input
                  id="ws-desc"
                  placeholder="简短描述..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>
              <Button onClick={handleCreate} className="w-full">
                创建
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {workspaces.length === 0 ? (
        <Card className="demo-panel flex flex-col items-center py-16">
          <FolderKanban className="mb-4 h-12 w-12 text-[var(--sea-ink-soft)]" />
          <p className="text-[var(--sea-ink-soft)]">还没有工作区，点击上方按钮创建一个</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => {
            const cols = listCollections(ws.id)
            return (
              <Link
                key={ws.id}
                to="/workspaces/$id"
                params={{ id: ws.id }}
                className="block no-underline"
              >
                <Card className="feature-card cursor-pointer rounded-2xl p-5 transition">
                  <CardHeader className="p-0 pb-3">
                    <CardTitle className="text-lg">{ws.name}</CardTitle>
                    {ws.description && (
                      <CardDescription>{ws.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="flex items-center gap-2 text-sm text-[var(--sea-ink-soft)]">
                      <Badge variant="secondary">
                        {cols.length} 个集合
                      </Badge>
                      <span>{new Date(ws.createdAt).toLocaleDateString("zh-CN")}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      {/* Quick info */}
      <Card className="demo-panel mt-10">
        <CardHeader>
          <CardTitle className="text-base">Reviewer Flow</CardTitle>
          <CardDescription>
            评委操作路径：创建 WorkSpace → 添加 Collection → 配置 Policy Rules → 生成 Manifest
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Badge variant="outline" className="gap-1">
              <FileJson className="h-3 w-3" /> Policy Manifest
            </Badge>
            <Badge variant="outline" className="gap-1">
              <ExternalLink className="h-3 w-3" /> Walrus 存储
            </Badge>
            <Badge variant="outline">Transfer Policy</Badge>
            <Badge variant="outline">版税配置</Badge>
            <Badge variant="outline">白名单</Badge>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
