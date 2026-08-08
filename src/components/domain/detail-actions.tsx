"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FlaskConical, Link2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

async function post(url: string, body: Record<string, unknown>) {
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "保存失败");
}

export function RelationDialog({ itemId, candidates }: { itemId: string; candidates: Array<{ id: string; title: string; kind: string }> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  async function action(data: FormData) {
    setError("");
    try {
      await post("/api/relations", { sourceId: itemId, targetId: data.get("targetId"), relationType: data.get("relationType"), note: data.get("note") });
      setOpen(false); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "关联失败"); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger render={<Button variant="outline" />}><Link2 />建立关联</DialogTrigger>
    <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>关联情报记录</DialogTitle><DialogDescription>选择关联方向；当前记录是关系的发起方。</DialogDescription></DialogHeader>
      <form action={action} className="space-y-4">
        <div className="space-y-1.5"><Label htmlFor="targetId">目标记录</Label><select id="targetId" name="targetId" required className="h-9 w-full rounded-md border bg-white px-3 text-sm">{candidates.map((item) => <option key={item.id} value={item.id}>[{item.kind}] {item.title}</option>)}</select></div>
        <div className="space-y-1.5"><Label htmlFor="relationType">关系类型</Label><select id="relationType" name="relationType" className="h-9 w-full rounded-md border bg-white px-3 text-sm">
          <option value="EVIDENCE_FOR">支持证据</option><option value="EVIDENCE_AGAINST">反对证据</option><option value="SOLVES">解决</option><option value="RELATED">相关</option><option value="MENTIONS">提及</option><option value="COMPETES_WITH">竞争</option><option value="DERIVED_FROM">来源于</option>
        </select></div>
        <div className="space-y-1.5"><Label htmlFor="relationNote">关系说明</Label><Textarea id="relationNote" name="note" /></div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <DialogFooter><Button type="submit">保存关联</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

export function ClaimDialog({ itemId }: { itemId: string }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [error, setError] = useState("");
  async function action(data: FormData) {
    try { await post("/api/claims", { itemId, type: data.get("type"), content: data.get("content"), confidence: data.get("confidence") || undefined }); setOpen(false); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "保存失败"); }
  }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger render={<Button variant="outline" />}><Plus />添加判断</DialogTrigger>
    <DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>添加类型化判断</DialogTitle><DialogDescription>不要将推断写成事实；已验证结论应有来源或验证记录支持。</DialogDescription></DialogHeader>
      <form action={action} className="space-y-4"><div className="space-y-1.5"><Label htmlFor="claimType">类型</Label><select id="claimType" name="type" className="h-9 w-full rounded-md border bg-white px-3 text-sm"><option value="FACT">事实</option><option value="VERBATIM">用户原话</option><option value="INFERENCE">推断</option><option value="HYPOTHESIS">假设</option><option value="VALIDATED_CONCLUSION">已验证结论</option></select></div>
        <div className="space-y-1.5"><Label htmlFor="claimContent">内容</Label><Textarea id="claimContent" name="content" required /></div><div className="space-y-1.5"><Label htmlFor="claimConfidence">置信度（0-100，可选）</Label><Input id="claimConfidence" name="confidence" type="number" min="0" max="100" /></div>{error ? <p className="text-sm text-red-700">{error}</p> : null}<DialogFooter><Button type="submit">保存判断</Button></DialogFooter></form>
    </DialogContent></Dialog>;
}

export function ValidationDialog({ hypothesisId }: { hypothesisId: string }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [error, setError] = useState("");
  async function action(data: FormData) {
    try { await post("/api/validations", { hypothesisId, method: data.get("method"), cost: data.get("cost"), cycle: data.get("cycle"), metric: data.get("metric"), result: data.get("result"), outcome: data.get("outcome") }); setOpen(false); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "保存失败"); }
  }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger render={<Button />}><FlaskConical />录入验证结果</DialogTrigger>
    <DialogContent className="sm:max-w-xl"><DialogHeader><DialogTitle>录入验证记录</DialogTitle><DialogDescription>保存后会同步更新假设状态，但不会删除原有正反证据。</DialogDescription></DialogHeader>
      <form action={action} className="grid gap-4 sm:grid-cols-2"><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="method">验证方式</Label><Input id="method" name="method" required /></div><div className="space-y-1.5"><Label htmlFor="cost">成本</Label><Input id="cost" name="cost" /></div><div className="space-y-1.5"><Label htmlFor="cycle">周期</Label><Input id="cycle" name="cycle" /></div><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="metric">指标</Label><Textarea id="metric" name="metric" /></div><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="result">结果</Label><Textarea id="result" name="result" required /></div><div className="space-y-1.5 sm:col-span-2"><Label htmlFor="outcome">结论状态</Label><select id="outcome" name="outcome" className="h-9 w-full rounded-md border bg-white px-3 text-sm"><option value="PARTIALLY_VERIFIED">部分验证</option><option value="VERIFIED">已验证</option><option value="REJECTED">被推翻</option><option value="UNVERIFIED">未验证</option></select></div>{error ? <p className="text-sm text-red-700 sm:col-span-2">{error}</p> : null}<DialogFooter className="sm:col-span-2"><Button type="submit">保存结果</Button></DialogFooter></form>
    </DialogContent></Dialog>;
}
