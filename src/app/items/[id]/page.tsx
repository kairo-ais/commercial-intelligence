import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Link2, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClaimDialog, RelationDialog, ValidationDialog } from "@/components/domain/detail-actions";
import { prisma } from "@/lib/prisma";
import { claimTypeLabels, itemKindLabels, kindRoutes } from "@/lib/constants";

export const dynamic = "force-dynamic";

const fieldLabels: Record<string, string> = {
  sourcePlatform: "平台", authorAlias: "用户自称", countryRegion: "国家/地区", translation: "中文翻译", scenario: "场景", emotion: "情绪", coreNeed: "核心需求", currentSolution: "当前解决方式", complaint: "抱怨点", purchaseBehavior: "真实购买行为", purchasedProduct: "购买产品", paymentRange: "支付金额区间", worthInterview: "值得访谈", notes: "备注", capturedAt: "录入日期",
  productUrl: "产品链接", platform: "平台", category: "品类 / 类型", price: "售价", currency: "货币", estimatedCost: "估算成本", reviewCount: "评论数量", rating: "评分", salesProxy: "销量代理指标", coreSellingPoint: "核心卖点", purchaseReason: "购买理由", frequentComplaint: "高频差评", isCustomizable: "可定制", isIdentityCoded: "身份化", hasPrivacyNeed: "隐私需求", hasAdultAttribute: "成人属性", logisticsDifficulty: "物流难度", returnRisk: "退货风险", supplyChainDifficulty: "供应链难度", marginPotential: "毛利潜力", improvementOpportunity: "改良机会", demandScore: "需求评分", purchaseEvidenceScore: "购买证据评分", painScore: "痛点评分", solvabilityScore: "可解决性评分", opportunityScore: "机会评分", recordedAt: "日期",
  website: "官网", country: "国家", foundedYear: "成立年份", positioning: "品牌定位", homepagePromise: "首页第一句话", coreProducts: "主力产品", priceBand: "价格带", coreCustomer: "核心用户", identityCulture: "身份文化", hasMembership: "会员", hasCommunity: "社群", tiktok: "TikTok", instagram: "Instagram", xProfile: "X", reddit: "Reddit", youtube: "YouTube", trafficSources: "流量来源", seoCharacteristics: "SEO 特点", advertising: "广告方式", emailMarketing: "邮件营销", paymentMethods: "支付方式", logistics: "物流方式", strengths: "核心优势", weaknesses: "核心弱点", monetizationThesis: "盈利逻辑推断", learnableStructure: "值得学习的结构", riskPoints: "风险点",
  creator: "创作者", contentUrl: "内容链接", title: "内容标题", firstThreeSeconds: "前 3 秒", topic: "主题", format: "形式", views: "播放量", likes: "点赞量", comments: "评论量", saves: "收藏量", commentEmotion: "评论情绪", productShown: "出现产品", directSale: "直接销售", cta: "CTA", spreadReason: "传播原因", copyableStructure: "可复制结构", targetAudience: "目标人群",
  profileUrl: "主页链接", followers: "粉丝量", contentDirection: "内容方向", audienceProfile: "用户画像", averageEngagement: "平均互动", commercialization: "商业化", sponsoredFrequency: "商单频率", trustScore: "信任程度", contact: "联系方式", estimatedRate: "预估报价", pastCollaborations: "历史合作", cooperationFit: "合作匹配", engagementQuality: "互动质量", cooperationEase: "合作可行性", riskPenalty: "风险扣分", priorityScore: "合作优先级",
  platformName: "平台名称", platformType: "平台类型", allowedContent: "允许内容", prohibitedContent: "禁止内容", adRestrictions: "广告限制", adultRestrictions: "成人限制", paymentRestrictions: "支付限制", freezeRisk: "冻结风险", chargebackRisk: "拒付风险", countryRestrictions: "国家限制", privacyRequirements: "隐私要求", riskLevel: "风险等级", lastVerifiedAt: "最近核验", sourceUrl: "来源链接",
  name: "假设名称", description: "假设描述", hypothesisType: "假设类型", currentConfidence: "当前置信度", verificationMethod: "验证方式", verificationCost: "验证成本", verificationCycle: "验证周期", verificationMetric: "验证指标", verificationResult: "验证结果", status: "当前状态", nextAction: "下一步行动",
  opportunityName: "机会名称", userWho: "用户是谁", problem: "问题是什么", whyCurrentBad: "当前方案为什么不好", possibleProduct: "可能产品", totalScore: "总分", evidenceCount: "证据数量", risk: "风险", stage: "阶段",
};

const valueLabels: Record<string, string> = {
  YES: "是", NO: "否", UNKNOWN: "未知", LOW: "低", MEDIUM: "中", HIGH: "高", EXTREME: "极高",
  UNVERIFIED: "未验证", PARTIALLY_VERIFIED: "部分验证", VERIFIED: "已验证", REJECTED: "被推翻",
  OBSERVE: "观察", VALIDATE: "验证", PRODUCT_TEST: "测试产品", ENTER: "正式进入", STOP: "停止",
  IDENTITY_RESONANCE: "身份共鸣型", PAIN_POINT: "痛点型", STORY: "故事型", TUTORIAL: "教程型", CONTROVERSIAL: "争议观点型", GROUP_MEME: "群体梗型", PRODUCT_DEMO: "产品演示型", OTHER: "其他",
};
const relationLabels: Record<string, string> = { SUPPORTS: "支持", CONTRADICTS: "反对", RELATED: "相关", EVIDENCE_FOR: "支持证据", EVIDENCE_AGAINST: "反对证据", SOLVES: "解决", COMPETES_WITH: "竞争", MENTIONS: "提及", DERIVED_FROM: "来源于" };

function formatValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "-";
  if (value instanceof Date) return value.toLocaleDateString("zh-CN");
  if (typeof value === "string" && valueLabels[value]) return valueLabels[value];
  return String(value);
}

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.researchItem.findFirst({
    where: { id, deletedAt: null },
    include: {
      quote: true, product: true, competitor: true, content: true, kol: true, risk: true,
      hypothesis: { include: { validations: { orderBy: { recordedAt: "desc" } } } }, opportunity: true,
      tags: { include: { tag: true } }, sources: { include: { source: true } }, claims: { orderBy: { createdAt: "desc" } },
      outgoing: { include: { target: true } }, incoming: { include: { source: true } },
    },
  });
  if (!item) notFound();
  const candidates = await prisma.researchItem.findMany({ where: { projectId: item.projectId, deletedAt: null, id: { not: item.id } }, select: { id: true, title: true, kind: true }, orderBy: { updatedAt: "desc" } });
  const entity = item.quote ?? item.product ?? item.competitor ?? item.content ?? item.kol ?? item.risk ?? item.hypothesis ?? item.opportunity;
  const fields = entity ? Object.entries(entity).filter(([key]) => key !== "itemId" && key !== "originalText" && key !== "validations") : [];
  const relations = [
    ...item.outgoing.map((relation) => ({ id: relation.id, direction: "out", type: relation.relationType, record: relation.target, note: relation.note })),
    ...item.incoming.map((relation) => ({ id: relation.id, direction: "in", type: relation.relationType, record: relation.source, note: relation.note })),
  ];

  return <div className="mx-auto max-w-7xl space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        <Button variant="ghost" size="sm" className="-ml-2 mb-2" nativeButton={false} render={<Link href={kindRoutes[item.kind]} />}><ArrowLeft />返回{itemKindLabels[item.kind]}库</Button>
        <div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{itemKindLabels[item.kind]}</Badge>{item.isDemo ? <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-100">DEMO DATA</Badge> : null}</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">{item.title}</h1>
        {item.summary ? <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.summary}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2"><ClaimDialog itemId={item.id} /><RelationDialog itemId={item.id} candidates={candidates.map((entry) => ({ ...entry, kind: itemKindLabels[entry.kind] }))} />{item.hypothesis ? <ValidationDialog hypothesisId={item.id} /> : null}</div>
    </div>

    {item.quote ? <section className="border-l-4 border-teal-600 bg-white px-5 py-4 shadow-sm"><div className="mb-2 flex items-center gap-2 text-xs font-medium text-teal-800"><Quote className="size-4" />永久保留的用户原话</div><blockquote className="text-base leading-7 text-zinc-900">{item.quote.originalText}</blockquote>{item.quote.translation ? <p className="mt-3 border-t pt-3 text-sm text-muted-foreground">中文翻译：{item.quote.translation}</p> : null}</section> : null}

    {item.opportunity ? <section className="grid grid-cols-2 gap-3 md:grid-cols-5">{[["需求", item.opportunity.demandScore], ["购买证据", item.opportunity.purchaseEvidenceScore], ["痛点", item.opportunity.painScore], ["可解决性", item.opportunity.solvabilityScore]].map(([label, value]) => <div key={label} className="rounded-md border bg-white px-4 py-3"><div className="text-xs text-muted-foreground">{label}</div><div className="mt-1 text-2xl font-semibold tabular-nums">{value}<span className="text-xs font-normal text-muted-foreground"> / 5</span></div></div>)}<div className="col-span-2 rounded-md border border-teal-200 bg-teal-50 px-4 py-3 md:col-span-1"><div className="text-xs text-teal-800">总分</div><div className="mt-1 text-2xl font-semibold tabular-nums text-teal-800">{item.opportunity.totalScore}<span className="text-xs font-normal"> / 20</span></div></div></section> : null}

    <div className="grid gap-5 xl:grid-cols-[1.35fr_0.8fr]">
      <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">结构化字段</h2></div><dl className="grid grid-cols-1 sm:grid-cols-2">{fields.map(([key, value]) => <div key={key} className="border-b px-4 py-3 last:border-b-0 sm:odd:border-r"><dt className="text-xs text-muted-foreground">{fieldLabels[key] ?? key}</dt><dd className="mt-1 break-words text-sm leading-6 text-zinc-900">{formatValue(value)}</dd></div>)}</dl></section>

      <div className="space-y-5">
        <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">原始来源</h2></div><div className="divide-y">{item.sources.length ? item.sources.map(({ source }) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50"><ExternalLink className="mt-0.5 size-4 shrink-0 text-teal-700" /><div className="min-w-0"><div className="truncate text-sm font-medium">{source.title ?? source.url}</div><div className="mt-1 text-xs text-muted-foreground">{source.platform} · 核验于 {source.accessedAt.toLocaleDateString("zh-CN")}</div></div></a>) : <p className="px-4 py-5 text-sm text-muted-foreground">该记录尚未添加来源。</p>}</div></section>
        <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">事实与判断</h2></div><div className="divide-y">{item.claims.map((claim) => <div key={claim.id} className="px-4 py-3"><div className="flex items-center gap-2"><Badge variant="outline">{claimTypeLabels[claim.type]}</Badge>{claim.confidence !== null ? <span className="text-xs text-muted-foreground">置信度 {claim.confidence}%</span> : null}</div><p className="mt-2 text-sm leading-6">{claim.content}</p></div>)}</div></section>
      </div>
    </div>

    <section className="overflow-hidden rounded-md border bg-white"><div className="flex items-center gap-2 border-b px-4 py-3"><Link2 className="size-4 text-teal-700" /><h2 className="text-sm font-semibold">关联证据与记录</h2><span className="text-xs text-muted-foreground">{relations.length} 条</span></div><div className="grid divide-y md:grid-cols-2 md:divide-x md:divide-y-0">{relations.length ? relations.map((relation) => <Link key={relation.id} href={`/items/${relation.record.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50"><Badge variant="outline" className="shrink-0">{relationLabels[relation.type]}</Badge><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{relation.record.title}</div><div className="mt-1 text-xs text-muted-foreground">{itemKindLabels[relation.record.kind]}{relation.note ? ` · ${relation.note}` : ""}</div></div>{relation.direction === "out" ? <ArrowRight className="size-4 text-zinc-400" /> : <ArrowLeft className="size-4 text-zinc-400" />}</Link>) : <p className="px-4 py-6 text-sm text-muted-foreground md:col-span-2">尚无关联记录，可用“建立关联”连接用户原话、产品、竞品、内容、假设或机会。</p>}</div></section>

    {item.hypothesis?.validations.length ? <section className="overflow-hidden rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">验证记录</h2></div><div className="divide-y">{item.hypothesis.validations.map((validation) => <div key={validation.id} className="grid gap-2 px-4 py-3 md:grid-cols-[150px_1fr_auto]"><div><div className="text-sm font-medium">{validation.method}</div><div className="text-xs text-muted-foreground">{validation.recordedAt.toLocaleDateString("zh-CN")}</div></div><div><div className="text-xs text-muted-foreground">结果</div><p className="mt-1 text-sm">{validation.result}</p></div><Badge variant="outline">{valueLabels[validation.outcome]}</Badge></div>)}</div></section> : null}
  </div>;
}
