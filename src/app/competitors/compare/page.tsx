import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CompetitorCompare } from "@/components/domain/competitor-compare";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getActiveProject } from "@/lib/records";
import { prisma } from "@/lib/prisma";
import { triStateLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CompetitorComparePage() {
  const project = await getActiveProject();
  const competitors = await prisma.competitor.findMany({ where: { item: { projectId: project.id, deletedAt: null } }, include: { item: true }, orderBy: { item: { title: "asc" } } });
  const data = competitors.map((entry) => ({ id: entry.itemId, name: entry.item.title, isDemo: entry.item.isDemo, values: {
    positioning: entry.positioning ?? "", homepagePromise: entry.homepagePromise ?? "", coreProducts: entry.coreProducts ?? "", priceBand: entry.priceBand ?? "", coreCustomer: entry.coreCustomer ?? "",
    identityCulture: triStateLabels[entry.identityCulture], membership: triStateLabels[entry.hasMembership], community: triStateLabels[entry.hasCommunity], trafficSources: entry.trafficSources ?? "", seo: entry.seoCharacteristics ?? "",
    advertising: entry.advertising ?? "", email: entry.emailMarketing ?? "", payment: entry.paymentMethods ?? "", logistics: entry.logistics ?? "", strengths: entry.strengths ?? "", weaknesses: entry.weaknesses ?? "", monetization: entry.monetizationThesis ?? "", learnable: entry.learnableStructure ?? "", risk: entry.riskPoints ?? "",
  } }));
  return <div><PageHeader title="竞品横向对比" description="选择 2–5 个竞品，对定位、增长结构、经营方式和风险进行同维度比较。" actions={<Button variant="outline" nativeButton={false} render={<Link href="/competitors" />}><ArrowLeft />返回竞品库</Button>} /><CompetitorCompare competitors={data} /></div>;
}
