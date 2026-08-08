import { prisma } from "@/lib/prisma";
import { getActiveProject } from "@/lib/records";
import { itemKindLabels } from "@/lib/constants";

export type Frequency = { label: string; count: number };
export type WeeklySnapshot = {
  weekStart: string; weekEnd: string; newSignals: Frequency[]; needs: Frequency[]; complaints: Frequency[];
  purchases: Frequency[]; opportunities: Array<{ id: string; title: string; score: number }>;
  rejectedHypotheses: Array<{ id: string; title: string }>;
  risks: Array<{ id: string; title: string; level: string }>;
  nextValidations: Array<{ id: string; title: string; confidence: number; action: string }>;
};

export function rankText(values: Array<string | null | undefined>, limit = 5): Frequency[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const normalized = value?.trim();
    if (normalized) counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "zh-CN")).slice(0, limit);
}

export function currentWeekRange() {
  const now = new Date(); const day = now.getDay() || 7;
  const start = new Date(now); start.setDate(now.getDate() - day + 1); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setDate(start.getDate() + 7); end.setMilliseconds(-1);
  return { start, end };
}

export async function generateWeeklySnapshot(): Promise<WeeklySnapshot> {
  const project = await getActiveProject(); const { start, end } = currentWeekRange();
  const [items, quotes, needTags, opportunities, rejected, risks, hypotheses] = await Promise.all([
    prisma.researchItem.findMany({ where: { projectId: project.id, deletedAt: null, createdAt: { gte: start, lte: end } }, select: { kind: true } }),
    prisma.userQuote.findMany({ where: { item: { projectId: project.id, deletedAt: null }, capturedAt: { gte: start, lte: end } } }),
    prisma.itemTag.findMany({ where: { item: { projectId: project.id, deletedAt: null, createdAt: { gte: start, lte: end } }, tag: { category: "NEED" } }, include: { tag: true } }),
    prisma.opportunity.findMany({ where: { item: { projectId: project.id, deletedAt: null, createdAt: { gte: start, lte: end } } }, include: { item: true }, orderBy: { totalScore: "desc" }, take: 8 }),
    prisma.hypothesis.findMany({ where: { item: { projectId: project.id, deletedAt: null }, status: "REJECTED", OR: [{ recordedAt: { gte: start, lte: end } }, { validations: { some: { recordedAt: { gte: start, lte: end }, outcome: "REJECTED" } } }] }, include: { item: true } }),
    prisma.platformRisk.findMany({ where: { item: { projectId: project.id, deletedAt: null, createdAt: { gte: start, lte: end } } }, include: { item: true }, orderBy: { riskLevel: "desc" }, take: 8 }),
    prisma.hypothesis.findMany({ where: { item: { projectId: project.id, deletedAt: null }, status: { in: ["UNVERIFIED", "PARTIALLY_VERIFIED"] } }, include: { item: true }, orderBy: { currentConfidence: "desc" }, take: 8 }),
  ]);
  return {
    weekStart: start.toISOString(), weekEnd: end.toISOString(),
    newSignals: rankText(items.map((item) => itemKindLabels[item.kind]), 10),
    needs: rankText([...quotes.map((quote) => quote.coreNeed), ...needTags.map(({ tag }) => tag.name)]),
    complaints: rankText(quotes.map((quote) => quote.complaint)),
    purchases: rankText(quotes.filter((quote) => quote.purchaseBehavior === "YES").map((quote) => quote.purchasedProduct || quote.coreNeed)),
    opportunities: opportunities.map((entry) => ({ id: entry.itemId, title: entry.opportunityName, score: entry.totalScore })),
    rejectedHypotheses: rejected.map((entry) => ({ id: entry.itemId, title: entry.name })),
    risks: risks.map((entry) => ({ id: entry.itemId, title: entry.platformName, level: entry.riskLevel })),
    nextValidations: hypotheses.map((entry) => ({ id: entry.itemId, title: entry.name, confidence: entry.currentConfidence, action: entry.nextAction ?? entry.verificationMethod ?? "定义验证计划" })),
  };
}

export async function persistWeeklySnapshot() {
  const project = await getActiveProject(); const snapshot = await generateWeeklySnapshot();
  return prisma.weeklyReport.upsert({
    where: { projectId_weekStart_weekEnd: { projectId: project.id, weekStart: new Date(snapshot.weekStart), weekEnd: new Date(snapshot.weekEnd) } },
    update: { content: JSON.stringify(snapshot), generatedAt: new Date() },
    create: { projectId: project.id, weekStart: new Date(snapshot.weekStart), weekEnd: new Date(snapshot.weekEnd), content: JSON.stringify(snapshot) },
  });
}
