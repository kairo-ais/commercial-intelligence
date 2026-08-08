"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type CompetitorView = {
  id: string; name: string; isDemo: boolean;
  values: Record<string, string>;
};

const rows = [
  ["positioning", "品牌定位"], ["homepagePromise", "首页第一句话"], ["coreProducts", "主力产品"], ["priceBand", "价格带"],
  ["coreCustomer", "核心用户"], ["identityCulture", "身份文化"], ["membership", "会员"], ["community", "社群"],
  ["trafficSources", "主要流量来源"], ["seo", "SEO 特点"], ["advertising", "广告方式"], ["email", "邮件营销"],
  ["payment", "支付方式"], ["logistics", "物流方式"], ["strengths", "核心优势"], ["weaknesses", "核心弱点"],
  ["monetization", "盈利逻辑推断"], ["learnable", "可学习结构"], ["risk", "风险点"],
] as const;

export function CompetitorCompare({ competitors }: { competitors: CompetitorView[] }) {
  const [selected, setSelected] = useState(competitors.slice(0, 2).map((entry) => entry.id));
  const active = competitors.filter((entry) => selected.includes(entry.id));
  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((entry) => entry !== id) : current.length < 5 ? [...current, id] : current);
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2 rounded-md border bg-white p-3">
      {competitors.map((competitor) => {
        const checked = selected.includes(competitor.id);
        return <button key={competitor.id} onClick={() => toggle(competitor.id)} className={cn("flex h-9 items-center gap-2 rounded-md border px-3 text-sm", checked ? "border-teal-600 bg-teal-50 text-teal-900" : "bg-white text-zinc-600 hover:bg-zinc-50")}><span className={cn("flex size-4 items-center justify-center rounded border", checked && "border-teal-600 bg-teal-600 text-white")}>{checked ? <Check className="size-3" /> : null}</span>{competitor.name}</button>;
      })}
      <span className="ml-auto self-center text-xs text-muted-foreground">已选择 {selected.length} / 5</span>
    </div>
    {active.length < 2 ? <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">至少选择 2 个竞品进行比较。</div> : (
      <div className="data-grid-scrollbar overflow-x-auto rounded-md border bg-white"><table className="w-full min-w-[900px] border-collapse text-sm"><thead><tr className="bg-zinc-50"><th className="w-44 border-b border-r px-4 py-3 text-left text-xs font-medium text-muted-foreground">对比维度</th>{active.map((competitor) => <th key={competitor.id} className="min-w-60 border-b border-r px-4 py-3 text-left last:border-r-0"><div className="flex items-center gap-2"><span className="font-semibold">{competitor.name}</span>{competitor.isDemo ? <Badge variant="outline" className="border-amber-300 text-[10px] text-amber-800">DEMO</Badge> : null}</div></th>)}</tr></thead><tbody>{rows.map(([key, label]) => <tr key={key} className="border-b last:border-b-0"><th className="border-r bg-zinc-50/60 px-4 py-3 text-left text-xs font-medium text-zinc-600">{label}</th>{active.map((competitor) => <td key={competitor.id} className="border-r px-4 py-3 align-top leading-6 text-zinc-800 last:border-r-0">{competitor.values[key] || "-"}</td>)}</tr>)}</tbody></table></div>
    )}
  </div>;
}
