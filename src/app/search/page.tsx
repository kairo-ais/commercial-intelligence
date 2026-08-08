import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { getActiveProject } from "@/lib/records";
import { prisma } from "@/lib/prisma";
import { itemKindLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams; const query = q.trim(); const project = await getActiveProject();
  const results = query ? await prisma.researchItem.findMany({
    where: { projectId: project.id, deletedAt: null, OR: [
      { title: { contains: query } }, { summary: { contains: query } }, { searchText: { contains: query } },
      { tags: { some: { tag: { name: { contains: query } } } } }, { claims: { some: { content: { contains: query } } } },
    ] }, include: { tags: { include: { tag: true } }, sources: { include: { source: true } } }, orderBy: { updatedAt: "desc" }, take: 100,
  }) : [];
  return <div><PageHeader title="全局搜索" description={query ? `“${query}” 找到 ${results.length} 条结果` : "搜索用户原话、产品、品牌、假设、机会、内容、KOL 和标签。"} />
    {!query ? <div className="flex min-h-64 flex-col items-center justify-center rounded-md border bg-white text-center"><Search className="mb-3 size-7 text-zinc-300" /><p className="text-sm text-muted-foreground">在顶部输入关键词开始搜索</p></div> : <section className="overflow-hidden rounded-md border bg-white"><div className="divide-y">{results.map((item) => <Link href={`/items/${item.id}`} key={item.id} className="grid gap-2 px-4 py-3 hover:bg-zinc-50 md:grid-cols-[110px_1fr_auto]"><div><Badge variant="outline">{itemKindLabels[item.kind]}</Badge>{item.isDemo ? <div className="mt-1 text-[10px] text-amber-700">DEMO DATA</div> : null}</div><div className="min-w-0"><div className="font-medium text-zinc-900">{item.title}</div><p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{item.summary || "无摘要"}</p><div className="mt-2 flex flex-wrap gap-1">{item.tags.map(({ tag }) => <Badge key={tag.id} variant="secondary" className="text-[10px]">{tag.name}</Badge>)}</div></div><div className="text-xs text-muted-foreground">{item.updatedAt.toLocaleDateString("zh-CN")}</div></Link>)}{!results.length ? <p className="p-10 text-center text-sm text-muted-foreground">没有匹配记录。可以尝试标签、平台或更短关键词。</p> : null}</div></section>}
  </div>;
}
