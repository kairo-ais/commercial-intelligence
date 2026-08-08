import {
  ClaimType,
  ContentCategory,
  HypothesisStatus,
  ItemKind,
  OpportunityStage,
  PrismaClient,
  RelationType,
  RiskLevel,
  TagCategory,
  TriState,
} from "@prisma/client";
import { calculateKolPriority, calculateOpportunityScore } from "../src/lib/scoring";

const prisma = new PrismaClient();

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

async function main() {
  const project = await prisma.researchProject.upsert({
    where: { slug: "gender-expression-market" },
    update: { isActive: true },
    create: {
      name: "Gender Expression 消费市场",
      slug: "gender-expression-market",
      description: "首个演示研究项目；全部初始记录均为 DEMO DATA。",
      isActive: true,
    },
  });

  await prisma.researchItem.deleteMany({ where: { projectId: project.id, isDemo: true } });

  const tagDefinitions: Array<[string, TagCategory]> = [
    ["隐私包装", TagCategory.NEED],
    ["尺码不确定", TagCategory.PAIN],
    ["身份表达", TagCategory.AUDIENCE],
    ["首次购买", TagCategory.SCENARIO],
    ["真实购买", TagCategory.PURCHASE],
    ["退换货", TagCategory.PAIN],
    ["支付风险", TagCategory.RISK],
    ["平台限制", TagCategory.RISK],
    ["教程内容", TagCategory.CONTENT],
    ["定制商品", TagCategory.PRODUCT],
  ];
  const tags = new Map<string, string>();
  for (const [name, category] of tagDefinitions) {
    const tag = await prisma.tag.upsert({
      where: { projectId_name: { projectId: project.id, name } },
      update: { category },
      create: { projectId: project.id, name, category },
    });
    tags.set(name, tag.id);
  }

  async function baseItem(input: {
    kind: ItemKind;
    title: string;
    summary?: string;
    score?: number;
    tagNames?: string[];
    sourceUrl?: string;
    platform?: string;
    createdAt?: Date;
  }) {
    const item = await prisma.researchItem.create({
      data: {
        projectId: project.id,
        kind: input.kind,
        title: input.title,
        summary: input.summary,
        importanceScore: input.score ?? 3,
        isDemo: true,
        searchText: [input.title, input.summary, ...(input.tagNames ?? [])].filter(Boolean).join(" "),
        createdAt: input.createdAt ?? new Date(),
      },
    });
    if (input.tagNames?.length) {
      await prisma.itemTag.createMany({
        data: input.tagNames.map((name) => ({ itemId: item.id, tagId: tags.get(name)! })),
      });
    }
    if (input.sourceUrl) {
      const source = await prisma.source.upsert({
        where: { projectId_url: { projectId: project.id, url: input.sourceUrl } },
        update: {},
        create: {
          projectId: project.id,
          url: input.sourceUrl,
          platform: input.platform ?? "DEMO",
          title: `DEMO 来源：${input.title}`,
          rawExcerpt: input.summary,
        },
      });
      await prisma.itemSource.create({ data: { itemId: item.id, sourceId: source.id } });
    }
    return item;
  }

  const quoteSpecs = [
    {
      title: "担心包裹外观暴露购买内容",
      text: "I would pay a bit more if the package looked completely ordinary.",
      translation: "如果包装看起来完全普通，我愿意多付一点钱。",
      need: "隐私包装",
      complaint: "现有商家对包装说明不清楚",
      tags: ["隐私包装", "真实购买", "首次购买"],
      purchase: TriState.YES,
      days: 1,
    },
    {
      title: "跨性别尺码表无法判断实际合身度",
      text: "The size chart assumes a body shape that does not match mine.",
      translation: "尺码表假设的体型和我不匹配。",
      need: "更包容的尺码建议",
      complaint: "尺码表缺少身体维度说明",
      tags: ["尺码不确定", "退换货"],
      purchase: TriState.YES,
      days: 2,
    },
    {
      title: "希望使用自提点而不是送货上门",
      text: "Pickup-point delivery would make ordering much less stressful.",
      translation: "如果能送到自提点，下单压力会小很多。",
      need: "隐私物流",
      complaint: "家人可能代收包裹",
      tags: ["隐私包装", "首次购买"],
      purchase: TriState.NO,
      days: 3,
    },
    {
      title: "愿意为定制尺寸支付溢价",
      text: "Custom measurements are worth paying for if returns are difficult.",
      translation: "如果退货困难，定制尺寸值得付费。",
      need: "定制尺寸",
      complaint: "国际退货成本高",
      tags: ["定制商品", "真实购买", "退换货"],
      purchase: TriState.YES,
      days: 4,
    },
    {
      title: "并不在意品牌身份标签",
      text: "I buy the item for fit and quality, not the identity branding.",
      translation: "我购买是为了合身和质量，而不是身份化品牌。",
      need: "产品质量",
      complaint: "身份营销有时显得刻意",
      tags: ["身份表达"],
      purchase: TriState.YES,
      days: 8,
    },
  ];
  const quoteIds: string[] = [];
  for (let i = 0; i < quoteSpecs.length; i += 1) {
    const q = quoteSpecs[i];
    const item = await baseItem({
      kind: ItemKind.QUOTE,
      title: q.title,
      summary: q.translation,
      score: i < 2 ? 5 : 4,
      tagNames: q.tags,
      sourceUrl: `https://example.com/demo/quote-${i + 1}`,
      platform: i % 2 ? "Reddit" : "X",
      createdAt: daysAgo(q.days),
    });
    quoteIds.push(item.id);
    await prisma.userQuote.create({
      data: {
        itemId: item.id,
        sourcePlatform: i % 2 ? "Reddit" : "X",
        authorAlias: `DEMO 用户 ${i + 1}`,
        countryRegion: i === 3 ? "德国" : "美国",
        originalText: q.text,
        translation: q.translation,
        scenario: "在线选购服饰",
        emotion: i === 4 ? "中性" : "焦虑",
        coreNeed: q.need,
        currentSolution: "阅读评论并询问客服",
        complaint: q.complaint,
        purchaseBehavior: q.purchase,
        purchasedProduct: q.purchase === TriState.YES ? "服饰" : null,
        paymentRange: q.purchase === TriState.YES ? "USD 30-80" : null,
        worthInterview: i < 4 ? TriState.YES : TriState.UNKNOWN,
        notes: "DEMO DATA",
        capturedAt: daysAgo(q.days),
      },
    });
    await prisma.claim.create({
      data: { itemId: item.id, type: ClaimType.VERBATIM, content: q.text },
    });
  }

  const productSpecs = [
    ["中性版型家居服", 5, 4, 4, 5, "隐私包装选项不明确"],
    ["可定制尺寸裙装", 4, 4, 5, 3, "交付周期和退换货规则可改良"],
    ["轻塑形基础层", 4, 5, 4, 4, "尺码指导不足"],
    ["身份主题饰品", 2, 2, 2, 5, "差异化较弱"],
  ] as const;
  const productIds: string[] = [];
  for (let i = 0; i < productSpecs.length; i += 1) {
    const [name, demand, evidence, pain, solve, improvement] = productSpecs[i];
    const total = calculateOpportunityScore({ demand, purchaseEvidence: evidence, pain, solvability: solve });
    const item = await baseItem({
      kind: ItemKind.PRODUCT,
      title: name,
      summary: improvement,
      score: Math.ceil(total / 4),
      tagNames: i === 1 ? ["定制商品", "尺码不确定"] : [i === 3 ? "身份表达" : "隐私包装"],
      sourceUrl: `https://example.com/demo/product-${i + 1}`,
      platform: "DEMO 商城",
      createdAt: daysAgo(i + 1),
    });
    productIds.push(item.id);
    await prisma.product.create({
      data: {
        itemId: item.id,
        productUrl: `https://example.com/demo/product-${i + 1}`,
        platform: "DEMO 商城",
        category: i === 3 ? "饰品" : "服饰",
        price: 49 + i * 20,
        currency: "USD",
        estimatedCost: 18 + i * 8,
        reviewCount: 120 + i * 63,
        rating: 4.1 + i * 0.1,
        salesProxy: `${300 + i * 170} 条带图评论`,
        coreSellingPoint: i === 1 ? "按多个身体维度定制" : "低调、舒适、日常可穿",
        purchaseReason: "合身与隐私",
        frequentComplaint: "尺码描述不够具体",
        isCustomizable: i === 1 ? TriState.YES : TriState.NO,
        isIdentityCoded: i === 3 ? TriState.YES : TriState.NO,
        hasPrivacyNeed: i < 3 ? TriState.YES : TriState.UNKNOWN,
        hasAdultAttribute: TriState.NO,
        logisticsDifficulty: i === 1 ? 4 : 2,
        returnRisk: i === 1 ? 4 : 3,
        supplyChainDifficulty: i === 1 ? 4 : 2,
        marginPotential: i === 3 ? 3 : 4,
        improvementOpportunity: improvement,
        demandScore: demand,
        purchaseEvidenceScore: evidence,
        painScore: pain,
        solvabilityScore: solve,
        opportunityScore: total,
        recordedAt: daysAgo(i + 1),
      },
    });
  }

  const competitorIds: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    const name = ["Quiet Fit", "Forma Lab", "Everyday Expression"][i];
    const item = await baseItem({
      kind: ItemKind.COMPETITOR,
      title: name,
      summary: ["隐私与基础款定位", "定制尺寸与高客单", "内容社区驱动"][i],
      score: 4,
      tagNames: i === 1 ? ["定制商品"] : ["身份表达"],
      sourceUrl: `https://example.com/demo/competitor-${i + 1}`,
      platform: "独立站",
      createdAt: daysAgo(i + 2),
    });
    competitorIds.push(item.id);
    await prisma.competitor.create({
      data: {
        itemId: item.id,
        website: `https://example.com/demo/competitor-${i + 1}`,
        country: ["美国", "英国", "加拿大"][i],
        foundedYear: 2021 + i,
        positioning: ["低调日常", "高级定制", "身份社群"][i],
        homepagePromise: ["Wear it your way.", "Made for your measurements.", "Expression, every day."][i],
        coreProducts: ["家居服、基础层", "定制裙装", "饰品与内容会员"][i],
        priceBand: ["USD 30-80", "GBP 90-220", "CAD 20-70"][i],
        coreCustomer: "重视合身和表达的年轻消费者",
        identityCulture: i === 0 ? TriState.NO : TriState.YES,
        hasMembership: i === 2 ? TriState.YES : TriState.NO,
        hasCommunity: i === 2 ? TriState.YES : TriState.UNKNOWN,
        tiktok: `https://example.com/demo/tiktok-${i + 1}`,
        instagram: `https://example.com/demo/instagram-${i + 1}`,
        trafficSources: i === 2 ? "短视频与社群" : "搜索与测评内容",
        seoCharacteristics: "长尾尺码问题页面",
        advertising: "创作者白名单广告",
        emailMarketing: "欢迎序列与弃购提醒",
        paymentMethods: "信用卡、PayPal",
        logistics: "第三方仓配；普通外包装",
        strengths: ["低调可信", "尺寸专业", "社区内容"][i],
        weaknesses: ["差异化有限", "交付慢", "商品深度不足"][i],
        monetizationThesis: ["高复购基础款", "定制溢价", "流量转商品和会员"][i],
        learnableStructure: "问题页 → 尺码教育 → 产品推荐",
        riskPoints: i === 2 ? "过度依赖单一平台流量" : "获客成本可能较高",
      },
    });
  }

  const contentIds: string[] = [];
  const categories = [ContentCategory.TUTORIAL, ContentCategory.PAIN_POINT, ContentCategory.IDENTITY_RESONANCE, ContentCategory.PRODUCT_DEMO];
  for (let i = 0; i < categories.length; i += 1) {
    const title = ["三步判断裙装尺码", "为什么常规尺码表会失效", "第一次找到合身版型", "隐私包装开箱"][i];
    const item = await baseItem({
      kind: ItemKind.CONTENT,
      title,
      summary: "高信息密度的短视频演示数据",
      score: 3 + (i % 2),
      tagNames: [i === 1 ? "尺码不确定" : "教程内容"],
      sourceUrl: `https://example.com/demo/content-${i + 1}`,
      platform: i % 2 ? "YouTube" : "TikTok",
      createdAt: daysAgo(i + 1),
    });
    contentIds.push(item.id);
    await prisma.contentRecord.create({
      data: {
        itemId: item.id,
        platform: i % 2 ? "YouTube" : "TikTok",
        creator: `DEMO Creator ${i + 1}`,
        contentUrl: `https://example.com/demo/content-${i + 1}`,
        title,
        firstThreeSeconds: "直接展示问题与前后对比",
        topic: "尺码、隐私与身份表达",
        format: i % 2 ? "讲解" : "竖屏演示",
        category: categories[i],
        views: 12000 + i * 8700,
        likes: 830 + i * 420,
        comments: 90 + i * 37,
        saves: 210 + i * 110,
        commentEmotion: "认同并追问购买链接",
        productShown: i === 3 ? TriState.YES : TriState.NO,
        directSale: i === 3 ? TriState.YES : TriState.NO,
        cta: i === 3 ? "查看产品页" : "收藏教程",
        spreadReason: "具体问题、可执行步骤、真实展示",
        copyableStructure: "问题钩子 → 三步解释 → 结果展示",
        targetAudience: "首次购买且担心尺码的人",
        recordedAt: daysAgo(i + 1),
      },
    });
  }

  for (let i = 0; i < 3; i += 1) {
    const trust = 3 + (i % 2);
    const fit = 5 - i;
    const engagement = 4 - (i % 2);
    const ease = 2 + i;
    const risk = i;
    const item = await baseItem({
      kind: ItemKind.KOL,
      title: ["Fit Notes", "Quiet Wardrobe", "Expression Lab"][i],
      summary: ["尺码教程", "低调穿搭", "身份文化评论"][i],
      score: 4,
      tagNames: [i === 2 ? "身份表达" : "教程内容"],
      sourceUrl: `https://example.com/demo/kol-${i + 1}`,
      platform: i === 1 ? "YouTube" : "TikTok",
      createdAt: daysAgo(i + 2),
    });
    await prisma.kolProfile.create({
      data: {
        itemId: item.id,
        platform: i === 1 ? "YouTube" : "TikTok",
        profileUrl: `https://example.com/demo/kol-${i + 1}`,
        followers: 38000 + i * 46000,
        contentDirection: ["尺码与版型", "日常穿搭", "文化观点"][i],
        audienceProfile: "18-34 岁，英语市场",
        averageEngagement: 4.2 - i * 0.4,
        commercialization: i === 0 ? TriState.NO : TriState.YES,
        sponsoredFrequency: i === 0 ? "低" : "每月 2-4 次",
        trustScore: trust,
        contact: `demo${i + 1}@example.com`,
        estimatedRate: `USD ${500 + i * 600}-${1000 + i * 900}`,
        pastCollaborations: "DEMO 合作记录",
        cooperationFit: fit,
        engagementQuality: engagement,
        cooperationEase: ease,
        riskPenalty: risk,
        priorityScore: calculateKolPriority({ audienceFit: fit, trust, engagement, cooperationEase: ease, riskPenalty: risk }),
        riskPoints: i === 2 ? "争议观点占比较高" : "无明显高风险",
        recordedAt: daysAgo(i + 2),
      },
    });
  }

  const riskIds: string[] = [];
  const riskLevels = [RiskLevel.HIGH, RiskLevel.EXTREME, RiskLevel.MEDIUM, RiskLevel.HIGH];
  for (let i = 0; i < riskLevels.length; i += 1) {
    const name = ["Meta Ads", "高风险支付通道", "跨境小包物流", "短视频平台内容审核"][i];
    const item = await baseItem({
      kind: ItemKind.RISK,
      title: name,
      summary: ["身份及成人暗示素材可能受限", "冻结与拒付风险较高", "隐私面单需逐仓核验", "内容语境可能触发误判"][i],
      score: riskLevels[i] === RiskLevel.EXTREME ? 5 : 4,
      tagNames: [i === 1 ? "支付风险" : "平台限制"],
      sourceUrl: `https://example.com/demo/risk-${i + 1}`,
      platform: "DEMO 政策页",
      createdAt: daysAgo(i + 1),
    });
    riskIds.push(item.id);
    await prisma.platformRisk.create({
      data: {
        itemId: item.id,
        platformName: name,
        platformType: ["广告", "支付", "物流", "内容"][i],
        website: `https://example.com/demo/risk-${i + 1}`,
        allowedContent: "一般服饰与教育内容",
        prohibitedContent: "露骨成人内容",
        adRestrictions: "需逐条核验素材与落地页",
        adultRestrictions: "限制成人暗示",
        paymentRestrictions: i === 1 ? "可能要求额外审核" : "未发现明确限制",
        freezeRisk: i === 1 ? "高" : "中",
        chargebackRisk: i === 1 ? "高" : "低至中",
        countryRestrictions: "以政策页为准",
        privacyRequirements: "不得收集非必要敏感信息",
        riskLevel: riskLevels[i],
        lastVerifiedAt: daysAgo(i + 1),
        sourceUrl: `https://example.com/demo/risk-${i + 1}`,
        notes: "DEMO DATA，不代表真实平台政策",
      },
    });
  }

  const hypothesisIds: string[] = [];
  const hypothesisSpecs = [
    ["用户愿意为隐私包装多付 10%", HypothesisStatus.UNVERIFIED, 65, "价格分层测试"],
    ["详细身体维度尺码工具能降低退货", HypothesisStatus.PARTIALLY_VERIFIED, 72, "小样本可用性测试"],
    ["内容教程比身份口号更能促进购买", HypothesisStatus.UNVERIFIED, 58, "内容落地页 A/B 测试"],
    ["身份化品牌是主要购买原因", HypothesisStatus.REJECTED, 30, "访谈与评论编码"],
    ["自提点能提升首次下单转化", HypothesisStatus.UNVERIFIED, 55, "结账页配送选项测试"],
  ] as const;
  for (let i = 0; i < hypothesisSpecs.length; i += 1) {
    const [name, status, confidence, method] = hypothesisSpecs[i];
    const item = await baseItem({
      kind: ItemKind.HYPOTHESIS,
      title: name,
      summary: `当前置信度 ${confidence}%`,
      score: Math.ceil(confidence / 20),
      tagNames: [i === 0 || i === 4 ? "隐私包装" : i === 1 ? "尺码不确定" : "身份表达"],
      createdAt: daysAgo(i + 1),
    });
    hypothesisIds.push(item.id);
    await prisma.hypothesis.create({
      data: {
        itemId: item.id,
        name,
        description: `DEMO 假设：${name}，需要使用真实市场数据验证。`,
        hypothesisType: i < 2 ? "需求与付费" : "获客与转化",
        currentConfidence: confidence,
        verificationMethod: method,
        verificationCost: i < 2 ? "低" : "中",
        verificationCycle: "1-2 周",
        verificationMetric: "转化率、选择率、退款率",
        verificationResult: status === HypothesisStatus.REJECTED ? "现有演示证据不支持" : null,
        status,
        nextAction: status === HypothesisStatus.REJECTED ? "停止将身份化作为核心卖点" : method,
        recordedAt: daysAgo(i + 1),
      },
    });
    await prisma.claim.create({ data: { itemId: item.id, type: ClaimType.HYPOTHESIS, content: name, confidence } });
  }
  await prisma.validationRecord.create({
    data: {
      hypothesisId: hypothesisIds[3],
      method: "DEMO 评论编码",
      metric: "主动提及购买原因的评论占比",
      result: "合身、质量和隐私的提及高于身份口号",
      outcome: HypothesisStatus.REJECTED,
      recordedAt: daysAgo(1),
    },
  });

  const opportunityIds: string[] = [];
  const opportunitySpecs = [
    ["可核验的隐私交付方案", 5, 4, 5, 5, OpportunityStage.VALIDATE],
    ["多身体维度尺码推荐工具", 5, 5, 5, 4, OpportunityStage.PRODUCT_TEST],
    ["小批量定制基础款", 4, 4, 4, 3, OpportunityStage.OBSERVE],
    ["身份主题通用饰品", 2, 2, 2, 5, OpportunityStage.STOP],
  ] as const;
  for (let i = 0; i < opportunitySpecs.length; i += 1) {
    const [name, demand, evidence, pain, solve, stage] = opportunitySpecs[i];
    const total = calculateOpportunityScore({ demand, purchaseEvidence: evidence, pain, solvability: solve });
    const item = await baseItem({
      kind: ItemKind.OPPORTUNITY,
      title: name,
      summary: `机会评分 ${total}/20`,
      score: Math.ceil(total / 4),
      tagNames: [i === 0 ? "隐私包装" : i === 1 ? "尺码不确定" : i === 2 ? "定制商品" : "身份表达"],
      createdAt: daysAgo(i + 1),
    });
    opportunityIds.push(item.id);
    await prisma.opportunity.create({
      data: {
        itemId: item.id,
        opportunityName: name,
        userWho: "重视隐私、合身与日常使用体验的消费者",
        problem: i === 0 ? "下单时担心暴露购买内容" : i === 1 ? "常规尺码表无法适配身体差异" : "现有方案缺少针对性",
        currentSolution: "询问客服、阅读评论、承担试错成本",
        whyCurrentBad: "信息不透明且购买风险由用户承担",
        possibleProduct: name,
        demandScore: demand,
        purchaseEvidenceScore: evidence,
        painScore: pain,
        solvabilityScore: solve,
        totalScore: total,
        evidenceCount: i === 0 ? 4 : 3,
        risk: i === 0 ? "物流执行一致性" : "早期样本偏差",
        stage,
        recordedAt: daysAgo(i + 1),
      },
    });
  }

  const relations = [
    [opportunityIds[0], quoteIds[0], RelationType.EVIDENCE_FOR],
    [opportunityIds[0], quoteIds[2], RelationType.EVIDENCE_FOR],
    [opportunityIds[0], productIds[0], RelationType.RELATED],
    [opportunityIds[0], hypothesisIds[0], RelationType.RELATED],
    [opportunityIds[1], quoteIds[1], RelationType.EVIDENCE_FOR],
    [opportunityIds[1], productIds[2], RelationType.SOLVES],
    [opportunityIds[1], competitorIds[1], RelationType.RELATED],
    [opportunityIds[1], contentIds[0], RelationType.MENTIONS],
    [hypothesisIds[3], quoteIds[4], RelationType.EVIDENCE_AGAINST],
    [hypothesisIds[0], quoteIds[0], RelationType.EVIDENCE_FOR],
  ] as const;
  await prisma.itemRelation.createMany({
    data: relations.map(([sourceId, targetId, relationType]) => ({ sourceId, targetId, relationType })),
  });

  console.log(`Seeded ${await prisma.researchItem.count({ where: { projectId: project.id, isDemo: true } })} DEMO DATA records.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
