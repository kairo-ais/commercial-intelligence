import type { ItemKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ACTIVE_PROJECT_SLUG, contentCategoryLabels, hypothesisStatusLabels, opportunityStageLabels, riskLevelLabels, triStateLabels } from "@/lib/constants";
import { opportunityLevel } from "@/lib/scoring";

export type TableRow = {
  id: string;
  title: string;
  summary: string;
  kind: ItemKind;
  importanceScore: number;
  isDemo: boolean;
  createdAt: string;
  tags: string[];
  sourceUrl: string;
  values: Record<string, string | number>;
};

export async function getActiveProject() {
  return prisma.researchProject.findUniqueOrThrow({ where: { slug: ACTIVE_PROJECT_SLUG } });
}

export async function getModuleRows(kind: ItemKind): Promise<TableRow[]> {
  const project = await getActiveProject();
  const items = await prisma.researchItem.findMany({
    where: { projectId: project.id, kind, deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      quote: true, product: true, competitor: true, content: true, kol: true,
      risk: true, hypothesis: true, opportunity: true,
      tags: { include: { tag: true } },
      sources: { include: { source: true } },
    },
  });
  return items.map((item) => {
    let values: Record<string, string | number> = {};
    if (item.quote) values = {
      platform: item.quote.sourcePlatform, country: item.quote.countryRegion ?? "-", need: item.quote.coreNeed ?? "-",
      emotion: item.quote.emotion ?? "-", purchase: triStateLabels[item.quote.purchaseBehavior], interview: triStateLabels[item.quote.worthInterview],
    };
    if (item.product) values = {
      platform: item.product.platform ?? "-", category: item.product.category ?? "-",
      price: item.product.price ? `${item.product.currency ?? ""} ${item.product.price.toString()}` : "-",
      rating: item.product.rating ?? 0, reviews: item.product.reviewCount ?? 0,
      opportunityScore: item.product.opportunityScore, level: opportunityLevel(item.product.opportunityScore),
    };
    if (item.competitor) values = {
      country: item.competitor.country ?? "-", positioning: item.competitor.positioning ?? "-",
      products: item.competitor.coreProducts ?? "-", priceBand: item.competitor.priceBand ?? "-",
      strengths: item.competitor.strengths ?? "-", risk: item.competitor.riskPoints ?? "-",
    };
    if (item.content) values = {
      platform: item.content.platform, creator: item.content.creator ?? "-", category: contentCategoryLabels[item.content.category],
      views: item.content.views ?? 0, likes: item.content.likes ?? 0, directSale: triStateLabels[item.content.directSale],
    };
    if (item.kol) values = {
      platform: item.kol.platform, followers: item.kol.followers ?? 0, direction: item.kol.contentDirection ?? "-",
      engagement: item.kol.averageEngagement ?? 0, commercial: triStateLabels[item.kol.commercialization], priority: item.kol.priorityScore,
    };
    if (item.risk) values = {
      type: item.risk.platformType ?? "-", level: riskLevelLabels[item.risk.riskLevel], ad: item.risk.adRestrictions ?? "-",
      payment: item.risk.paymentRestrictions ?? "-", verified: item.risk.lastVerifiedAt?.toLocaleDateString("zh-CN") ?? "未核验",
    };
    if (item.hypothesis) values = {
      type: item.hypothesis.hypothesisType ?? "-", confidence: item.hypothesis.currentConfidence,
      status: hypothesisStatusLabels[item.hypothesis.status], method: item.hypothesis.verificationMethod ?? "-",
      cycle: item.hypothesis.verificationCycle ?? "-", next: item.hypothesis.nextAction ?? "-",
    };
    if (item.opportunity) values = {
      user: item.opportunity.userWho ?? "-", problem: item.opportunity.problem ?? "-", total: item.opportunity.totalScore,
      evidence: item.opportunity.evidenceCount, stage: opportunityStageLabels[item.opportunity.stage], risk: item.opportunity.risk ?? "-",
    };
    return {
      id: item.id, title: item.title, summary: item.summary ?? "", kind: item.kind,
      importanceScore: item.importanceScore, isDemo: item.isDemo, createdAt: item.createdAt.toISOString(),
      tags: item.tags.map(({ tag }) => tag.name), sourceUrl: item.sources[0]?.source.url ?? "", values,
    };
  });
}
