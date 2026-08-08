import { NextResponse } from "next/server";
import { z } from "zod";
import { ClaimType, ItemKind, Prisma, TriState } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getActiveProject } from "@/lib/records";
import { calculateKolPriority, calculateOpportunityScore } from "@/lib/scoring";

const coreSchema = z.object({
  kind: z.nativeEnum(ItemKind),
  title: z.string().trim().min(1, "名称 / 标题不能为空"),
  summary: z.string().optional().default(""),
  importanceScore: z.coerce.number().int().min(0).max(5).default(3),
  tags: z.string().optional().default(""),
  sourceUrl: z.string().optional().default(""),
  claimType: z.string().optional().default("FACT"),
  isDemo: z.string().optional(),
});

function s(value: unknown) { return typeof value === "string" && value.trim() ? value.trim() : null; }
function n(value: unknown, fallback = 0) { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : fallback; }
function optionalDate(value: unknown) { return typeof value === "string" && value ? new Date(`${value}T12:00:00`) : undefined; }
function tri(value: unknown): TriState { return value === "YES" || value === "NO" ? value : TriState.UNKNOWN; }

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = coreSchema.parse(body);
    const project = await getActiveProject();
    const tagNames = input.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    const sourceUrl = input.sourceUrl || s(body.productUrl) || s(body.website) || s(body.profileUrl) || s(body.contentUrl) || "";
    const created = await prisma.$transaction(async (tx) => {
      const item = await tx.researchItem.create({
        data: {
          projectId: project.id,
          kind: input.kind,
          title: input.title,
          summary: input.summary,
          importanceScore: input.importanceScore,
          isDemo: input.isDemo === "true",
          searchText: Object.values(body).filter((value) => typeof value === "string").join(" "),
        },
      });
      if (tagNames.length) {
        for (const name of tagNames) {
          const tag = await tx.tag.upsert({
            where: { projectId_name: { projectId: project.id, name } },
            update: {},
            create: { projectId: project.id, name },
          });
          await tx.itemTag.create({ data: { itemId: item.id, tagId: tag.id } });
        }
      }
      if (sourceUrl) {
        const source = await tx.source.upsert({
          where: { projectId_url: { projectId: project.id, url: sourceUrl } },
          update: {},
          create: { projectId: project.id, url: sourceUrl, platform: s(body.sourcePlatform) || s(body.platform) || "手工录入" },
        });
        await tx.itemSource.create({ data: { itemId: item.id, sourceId: source.id } });
      }
      switch (input.kind) {
        case ItemKind.QUOTE:
          await tx.userQuote.create({ data: {
            itemId: item.id, sourcePlatform: s(body.sourcePlatform) || "未填写", authorAlias: s(body.authorAlias), countryRegion: s(body.countryRegion),
            originalText: s(body.originalText) || "", translation: s(body.translation), scenario: s(body.scenario), emotion: s(body.emotion),
            coreNeed: s(body.coreNeed), currentSolution: s(body.currentSolution), complaint: s(body.complaint), purchaseBehavior: tri(body.purchaseBehavior),
            purchasedProduct: s(body.purchasedProduct), paymentRange: s(body.paymentRange), worthInterview: tri(body.worthInterview), notes: s(body.notes), capturedAt: optionalDate(body.capturedAt),
          } });
          break;
        case ItemKind.PRODUCT: {
          const score = calculateOpportunityScore({ demand: n(body.demandScore), purchaseEvidence: n(body.purchaseEvidenceScore), pain: n(body.painScore), solvability: n(body.solvabilityScore) });
          await tx.product.create({ data: {
            itemId: item.id, productUrl: s(body.productUrl), platform: s(body.platform), category: s(body.category), price: s(body.price) ? new Prisma.Decimal(String(body.price)) : null,
            currency: s(body.currency), estimatedCost: s(body.estimatedCost) ? new Prisma.Decimal(String(body.estimatedCost)) : null, reviewCount: n(body.reviewCount) || null, rating: n(body.rating) || null,
            salesProxy: s(body.salesProxy), coreSellingPoint: s(body.coreSellingPoint), purchaseReason: s(body.purchaseReason), frequentComplaint: s(body.frequentComplaint),
            isCustomizable: tri(body.isCustomizable), isIdentityCoded: tri(body.isIdentityCoded), hasPrivacyNeed: tri(body.hasPrivacyNeed), hasAdultAttribute: tri(body.hasAdultAttribute),
            logisticsDifficulty: n(body.logisticsDifficulty), returnRisk: n(body.returnRisk), supplyChainDifficulty: n(body.supplyChainDifficulty), marginPotential: n(body.marginPotential), improvementOpportunity: s(body.improvementOpportunity),
            demandScore: n(body.demandScore), purchaseEvidenceScore: n(body.purchaseEvidenceScore), painScore: n(body.painScore), solvabilityScore: n(body.solvabilityScore), opportunityScore: score, recordedAt: optionalDate(body.recordedAt),
          } });
          break;
        }
        case ItemKind.COMPETITOR:
          await tx.competitor.create({ data: {
            itemId: item.id, website: s(body.website), country: s(body.country), foundedYear: n(body.foundedYear) || null, positioning: s(body.positioning), homepagePromise: s(body.homepagePromise), coreProducts: s(body.coreProducts),
            priceBand: s(body.priceBand), coreCustomer: s(body.coreCustomer), identityCulture: tri(body.identityCulture), hasMembership: tri(body.hasMembership), hasCommunity: tri(body.hasCommunity),
            tiktok: s(body.tiktok), instagram: s(body.instagram), xProfile: s(body.xProfile), reddit: s(body.reddit), youtube: s(body.youtube), trafficSources: s(body.trafficSources), seoCharacteristics: s(body.seoCharacteristics), advertising: s(body.advertising), emailMarketing: s(body.emailMarketing), paymentMethods: s(body.paymentMethods), logistics: s(body.logistics), strengths: s(body.strengths), weaknesses: s(body.weaknesses), monetizationThesis: s(body.monetizationThesis), learnableStructure: s(body.learnableStructure), riskPoints: s(body.riskPoints),
          } });
          break;
        case ItemKind.CONTENT:
          await tx.contentRecord.create({ data: {
            itemId: item.id, platform: s(body.platform) || "未填写", creator: s(body.creator), contentUrl: s(body.contentUrl), title: input.title, firstThreeSeconds: s(body.firstThreeSeconds), topic: s(body.topic), format: s(body.format), category: body.category || "OTHER", views: n(body.views) || null, likes: n(body.likes) || null, comments: n(body.comments) || null, saves: n(body.saves) || null, commentEmotion: s(body.commentEmotion), productShown: tri(body.productShown), directSale: tri(body.directSale), cta: s(body.cta), spreadReason: s(body.spreadReason), copyableStructure: s(body.copyableStructure), targetAudience: s(body.targetAudience), recordedAt: optionalDate(body.recordedAt),
          } });
          break;
        case ItemKind.KOL: {
          const priority = calculateKolPriority({ audienceFit: n(body.cooperationFit), trust: n(body.trustScore), engagement: n(body.engagementQuality), cooperationEase: n(body.cooperationEase), riskPenalty: n(body.riskPenalty) });
          await tx.kolProfile.create({ data: { itemId: item.id, platform: s(body.platform) || "未填写", profileUrl: s(body.profileUrl), followers: n(body.followers) || null, contentDirection: s(body.contentDirection), audienceProfile: s(body.audienceProfile), averageEngagement: n(body.averageEngagement) || null, commercialization: tri(body.commercialization), sponsoredFrequency: s(body.sponsoredFrequency), trustScore: n(body.trustScore), contact: s(body.contact), estimatedRate: s(body.estimatedRate), pastCollaborations: s(body.pastCollaborations), cooperationFit: n(body.cooperationFit), engagementQuality: n(body.engagementQuality), cooperationEase: n(body.cooperationEase), riskPenalty: n(body.riskPenalty), priorityScore: priority, riskPoints: s(body.riskPoints), recordedAt: optionalDate(body.recordedAt) } });
          break;
        }
        case ItemKind.RISK:
          await tx.platformRisk.create({ data: { itemId: item.id, platformName: input.title, platformType: s(body.platformType), website: s(body.website), allowedContent: s(body.allowedContent), prohibitedContent: s(body.prohibitedContent), adRestrictions: s(body.adRestrictions), adultRestrictions: s(body.adultRestrictions), paymentRestrictions: s(body.paymentRestrictions), freezeRisk: s(body.freezeRisk), chargebackRisk: s(body.chargebackRisk), countryRestrictions: s(body.countryRestrictions), privacyRequirements: s(body.privacyRequirements), riskLevel: body.riskLevel || "MEDIUM", lastVerifiedAt: optionalDate(body.lastVerifiedAt), sourceUrl: s(body.sourceUrl), notes: s(body.notes) } });
          break;
        case ItemKind.HYPOTHESIS:
          await tx.hypothesis.create({ data: { itemId: item.id, name: input.title, description: s(body.description) || input.summary, hypothesisType: s(body.hypothesisType), currentConfidence: n(body.currentConfidence), verificationMethod: s(body.verificationMethod), verificationCost: s(body.verificationCost), verificationCycle: s(body.verificationCycle), verificationMetric: s(body.verificationMetric), verificationResult: s(body.verificationResult), status: body.status || "UNVERIFIED", nextAction: s(body.nextAction), recordedAt: optionalDate(body.recordedAt) } });
          break;
        case ItemKind.OPPORTUNITY: {
          const total = calculateOpportunityScore({ demand: n(body.demandScore), purchaseEvidence: n(body.purchaseEvidenceScore), pain: n(body.painScore), solvability: n(body.solvabilityScore) });
          await tx.opportunity.create({ data: { itemId: item.id, opportunityName: input.title, userWho: s(body.userWho), problem: s(body.problem), currentSolution: s(body.currentSolution), whyCurrentBad: s(body.whyCurrentBad), possibleProduct: s(body.possibleProduct), demandScore: n(body.demandScore), purchaseEvidenceScore: n(body.purchaseEvidenceScore), painScore: n(body.painScore), solvabilityScore: n(body.solvabilityScore), totalScore: total, evidenceCount: 0, risk: s(body.risk), stage: body.stage || "OBSERVE", recordedAt: optionalDate(body.recordedAt) } });
          break;
        }
      }
      await tx.claim.create({ data: { itemId: item.id, type: input.claimType as ClaimType, content: input.summary || input.title } });
      return item;
    });
    return NextResponse.json({ id: created.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "保存失败" }, { status: 400 });
  }
}
