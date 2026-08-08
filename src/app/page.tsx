import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Ban, CalendarPlus, Database, FlaskConical, Lightbulb, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getActiveProject } from "@/lib/records";
import { prisma } from "@/lib/prisma";
import { hypothesisStatusLabels, itemKindLabels, opportunityStageLabels, riskLevelLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

function startOfWeek() {
  const now = new Date();
  const day = now.getDay() || 7;
  const start = new Date(now);
  start.setDate(now.getDate() - day + 1);
  start.setHours(0, 0, 0, 0);
  return start;
}

export default async function DashboardPage() {
  const project = await getActiveProject();
  const weekStart = startOfWeek();
  const [total, weekly, highOpportunities, pending, rejected, highRisks, opportunities, hypotheses, risks, recent, weeklyTags] = await Promise.all([
    prisma.researchItem.count({ where: { projectId: project.id, deletedAt: null } }),
    prisma.researchItem.count({ where: { projectId: project.id, deletedAt: null, createdAt: { gte: weekStart } } }),
    prisma.opportunity.count({ where: { item: { projectId: project.id, deletedAt: null }, totalScore: { gte: 16 }, stage: { not: "STOP" } } }),
    prisma.hypothesis.count({ where: { item: { projectId: project.id, deletedAt: null }, status: "UNVERIFIED" } }),
    prisma.hypothesis.count({ where: { item: { projectId: project.id, deletedAt: null }, status: "REJECTED" } }),
    prisma.platformRisk.count({ where: { item: { projectId: project.id, deletedAt: null }, riskLevel: { in: ["HIGH", "EXTREME"] } } }),
    prisma.opportunity.findMany({ where: { item: { projectId: project.id, deletedAt: null } }, orderBy: { totalScore: "desc" }, take: 10, include: { item: true } }),
    prisma.hypothesis.findMany({ where: { item: { projectId: project.id, deletedAt: null }, status: { in: ["UNVERIFIED", "PARTIALLY_VERIFIED"] } }, orderBy: { currentConfidence: "desc" }, take: 5, include: { item: true } }),
    prisma.platformRisk.findMany({ where: { item: { projectId: project.id, deletedAt: null }, riskLevel: { in: ["HIGH", "EXTREME"] } }, orderBy: { riskLevel: "desc" }, take: 6, include: { item: true } }),
    prisma.researchItem.findMany({ where: { projectId: project.id, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.itemTag.groupBy({ by: ["tagId"], where: { item: { projectId: project.id, deletedAt: null, createdAt: { gte: weekStart } } }, _count: { tagId: true }, orderBy: { _count: { tagId: "desc" } }, take: 8 }),
  ]);
  const tagNames = await prisma.tag.findMany({ where: { id: { in: weeklyTags.map((tag) => tag.tagId) } } });
  const tagMap = new Map(tagNames.map((tag) => [tag.id, tag]));
  const metrics = [
    ["情报总量", total, Database, "text-zinc-700", "bg-zinc-100"],
    ["本周新增", weekly, CalendarPlus, "text-teal-700", "bg-teal-50"],
    ["高价值机会", highOpportunities, Lightbulb, "text-amber-700", "bg-amber-50"],
    ["待验证假设", pending, FlaskConical, "text-blue-700", "bg-blue-50"],
    ["已被推翻", rejected, Ban, "text-zinc-700", "bg-zinc-100"],
    ["高风险项目", highRisks, ShieldAlert, "text-red-700", "bg-red-50"],
  ] as const;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">情报总览</h1>
          <p className="mt-1 text-sm text-muted-foreground">当前项目：{project.name}</p>
        </div>
        <Badge variant="outline" className="w-fit border-amber-300 bg-amber-50 text-amber-800">演示记录均标注 DEMO DATA</Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map(([label, value, Icon, color, background]) => (
          <Card key={label} className="rounded-md shadow-none">
            <CardContent className="flex items-center gap-3 p-3.5">
              <div className={`flex size-9 shrink-0 items-center justify-center rounded-md ${background}`}><Icon className={`size-4 ${color}`} /></div>
              <div className="min-w-0"><div className="text-2xl font-semibold tabular-nums">{value}</div><div className="truncate text-xs text-muted-foreground">{label}</div></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.9fr]">
        <section className="overflow-hidden rounded-md border bg-white">
          <div className="flex items-center justify-between border-b px-4 py-3"><div><h2 className="text-sm font-semibold">高分机会</h2><p className="text-xs text-muted-foreground">按总分从高到低</p></div><Link href="/opportunities" className="text-xs text-teal-700 hover:underline">查看全部</Link></div>
          <div className="divide-y">
            {opportunities.map((opportunity, index) => (
              <Link key={opportunity.itemId} href={`/items/${opportunity.itemId}`} className="grid grid-cols-[28px_1fr_auto] items-center gap-2 px-4 py-3 hover:bg-zinc-50">
                <span className="text-xs tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0"><div className="truncate text-sm font-medium">{opportunity.opportunityName}</div><div className="mt-0.5 truncate text-xs text-muted-foreground">{opportunity.problem}</div></div>
                <div className="flex items-center gap-2"><Badge variant="secondary">{opportunityStageLabels[opportunity.stage]}</Badge><span className="w-10 text-right text-lg font-semibold tabular-nums text-teal-700">{opportunity.totalScore}</span></div>
              </Link>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-md border bg-white">
          <div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">本周重复信号</h2><p className="text-xs text-muted-foreground">按标准化标签统计</p></div>
          <div className="divide-y">
            {weeklyTags.map((entry, index) => {
              const tag = tagMap.get(entry.tagId);
              const width = weeklyTags[0]?._count.tagId ? Math.round((entry._count.tagId / weeklyTags[0]._count.tagId) * 100) : 0;
              return (
                <div key={entry.tagId} className="px-4 py-3">
                  <div className="mb-1.5 flex items-center justify-between text-sm"><span>{tag?.name ?? "未知标签"}</span><span className="text-xs tabular-nums text-muted-foreground">{entry._count.tagId} 次</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100"><div className={`h-full rounded-full ${index === 0 ? "bg-teal-600" : "bg-zinc-400"}`} style={{ width: `${width}%` }} /></div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <section className="overflow-hidden rounded-md border bg-white">
          <div className="flex items-center justify-between border-b px-4 py-3"><h2 className="text-sm font-semibold">待验证假设</h2><Link href="/hypotheses" className="text-xs text-teal-700 hover:underline">进入验证库</Link></div>
          <div className="divide-y">{hypotheses.map((hypothesis) => <Link key={hypothesis.itemId} href={`/items/${hypothesis.itemId}`} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50"><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{hypothesis.name}</div><div className="mt-1 text-xs text-muted-foreground">{hypothesisStatusLabels[hypothesis.status]} · {hypothesis.verificationMethod ?? "未定义方法"}</div></div><span className="text-sm font-semibold tabular-nums text-blue-700">{hypothesis.currentConfidence}%</span></Link>)}</div>
        </section>

        <section className="overflow-hidden rounded-md border bg-white">
          <div className="flex items-center gap-2 border-b px-4 py-3"><AlertTriangle className="size-4 text-red-600" /><h2 className="text-sm font-semibold">风险提示</h2></div>
          <div className="divide-y">{risks.map((risk) => <Link key={risk.itemId} href={`/items/${risk.itemId}`} className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50"><Badge className={risk.riskLevel === "EXTREME" ? "bg-red-700" : "bg-orange-600"}>{riskLevelLabels[risk.riskLevel]}</Badge><div className="min-w-0"><div className="truncate text-sm font-medium">{risk.platformName}</div><div className="mt-1 line-clamp-1 text-xs text-muted-foreground">{risk.item.summary}</div></div></Link>)}</div>
        </section>

        <section className="overflow-hidden rounded-md border bg-white lg:col-span-2 xl:col-span-1">
          <div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">最近新增</h2></div>
          <div className="divide-y">{recent.map((item) => <Link key={item.id} href={`/items/${item.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50"><Badge variant="outline" className="w-16 justify-center text-[10px]">{itemKindLabels[item.kind]}</Badge><span className="min-w-0 flex-1 truncate text-sm">{item.title}</span><ArrowUpRight className="size-3.5 text-zinc-400" /></Link>)}</div>
        </section>
      </div>
    </div>
  );
}
