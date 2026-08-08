import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { GenerateReportButton } from "@/components/domain/generate-report-button";
import { Badge } from "@/components/ui/badge";
import { generateWeeklySnapshot, type Frequency } from "@/lib/weekly-report";
import { getActiveProject } from "@/lib/records";
import { prisma } from "@/lib/prisma";
import { riskLevelLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

function FrequencyList({ items, empty = "本周暂无足够信号" }: { items: Frequency[]; empty?: string }) {
  if (!items.length) return <p className="p-4 text-sm text-muted-foreground">{empty}</p>;
  return <div className="divide-y">{items.map((item) => <div key={item.label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm"><span>{item.label}</span><Badge variant="secondary">{item.count} 次</Badge></div>)}</div>;
}

export default async function WeeklyReportPage() {
  const project = await getActiveProject(); const snapshot = await generateWeeklySnapshot();
  const latest = await prisma.weeklyReport.findFirst({ where: { projectId: project.id }, orderBy: { generatedAt: "desc" } });
  const range = `${new Date(snapshot.weekStart).toLocaleDateString("zh-CN")} - ${new Date(snapshot.weekEnd).toLocaleDateString("zh-CN")}`;
  return <div className="space-y-5"><PageHeader title="本周情报周报" description={`统计周期：${range}；规则式聚合，不调用 AI。`} actions={<GenerateReportButton />} />
    {latest ? <div className="rounded-md border border-teal-200 bg-teal-50 px-4 py-2 text-xs text-teal-900">本周快照最近保存于 {latest.generatedAt.toLocaleString("zh-CN")}</div> : null}
    <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">1. 本周新增信号</h2></div><FrequencyList items={snapshot.newSignals} /></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">2. 高频需求</h2></div><FrequencyList items={snapshot.needs} /></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">3. 高频抱怨</h2></div><FrequencyList items={snapshot.complaints} /></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">4. 高频购买行为</h2></div><FrequencyList items={snapshot.purchases} /></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">5. 新商业机会</h2></div><div className="divide-y">{snapshot.opportunities.map((entry) => <Link href={`/items/${entry.id}`} key={entry.id} className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-zinc-50"><span>{entry.title}</span><Badge className="bg-teal-700">{entry.score}/20</Badge></Link>)}</div></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">6. 被推翻假设</h2></div><div className="divide-y">{snapshot.rejectedHypotheses.length ? snapshot.rejectedHypotheses.map((entry) => <Link href={`/items/${entry.id}`} key={entry.id} className="block px-4 py-3 text-sm hover:bg-zinc-50">{entry.title}</Link>) : <p className="p-4 text-sm text-muted-foreground">本周没有新推翻的假设</p>}</div></section>
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">7. 新风险</h2></div><div className="divide-y">{snapshot.risks.map((entry) => <Link href={`/items/${entry.id}`} key={entry.id} className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-zinc-50"><span>{entry.title}</span><Badge variant="outline">{riskLevelLabels[entry.level as keyof typeof riskLevelLabels]}</Badge></Link>)}</div></section>
      <section className="overflow-hidden rounded-md border bg-white lg:col-span-2"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">8. 下周建议验证事项</h2></div><div className="divide-y">{snapshot.nextValidations.map((entry) => <Link href={`/items/${entry.id}`} key={entry.id} className="grid gap-1 px-4 py-3 hover:bg-zinc-50 sm:grid-cols-[1fr_auto]"><div><div className="text-sm font-medium">{entry.title}</div><div className="mt-1 text-xs text-muted-foreground">下一步：{entry.action}</div></div><span className="text-sm font-semibold text-blue-700">{entry.confidence}%</span></Link>)}</div></section>
    </div>
  </div>;
}
