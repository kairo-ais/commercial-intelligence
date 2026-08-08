"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const categoryLabels: Record<string, string> = { NEED: "需求", PAIN: "痛点", PURCHASE: "购买行为", AUDIENCE: "人群", SCENARIO: "场景", PRODUCT: "产品", CONTENT: "内容", RISK: "风险", PLATFORM: "平台", GENERAL: "通用" };

export function TagManager({ tags }: { tags: Array<{ id: string; name: string; category: string; count: number }> }) {
  const router = useRouter(); const [error, setError] = useState("");
  async function action(data: FormData) {
    setError(""); const response = await fetch("/api/tags", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.get("name"), category: data.get("category") }) });
    if (!response.ok) { const result = await response.json(); setError(result.error ?? "保存失败"); return; }
    router.refresh();
  }
  return <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
    <form action={action} className="h-fit space-y-4 rounded-md border bg-white p-4"><div><h2 className="text-sm font-semibold">新建标准标签</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">周报的高频需求、痛点和购买行为依赖标签分类。</p></div><Input name="name" required placeholder="例如：隐私包装" /><select name="category" className="h-9 w-full rounded-md border bg-white px-3 text-sm">{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{error ? <p className="text-sm text-red-700">{error}</p> : null}<Button type="submit"><Plus />保存标签</Button></form>
    <section className="overflow-hidden rounded-md border bg-white"><div className="grid grid-cols-[1fr_120px_80px] border-b bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-600"><span>标签</span><span>分类</span><span className="text-right">关联记录</span></div><div className="divide-y">{tags.map((tag) => <div key={tag.id} className="grid grid-cols-[1fr_120px_80px] items-center px-4 py-3 text-sm"><span className="font-medium">{tag.name}</span><Badge variant="secondary" className="w-fit">{categoryLabels[tag.category]}</Badge><span className="text-right tabular-nums text-muted-foreground">{tag.count}</span></div>)}</div></section>
  </div>;
}
