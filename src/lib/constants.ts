import type { ItemKind } from "@prisma/client";

export const ACTIVE_PROJECT_SLUG = "gender-expression-market";

export const itemKindLabels: Record<ItemKind, string> = {
  QUOTE: "用户原话",
  PRODUCT: "产品",
  COMPETITOR: "竞品",
  CONTENT: "内容",
  KOL: "KOL",
  RISK: "平台风险",
  HYPOTHESIS: "假设",
  OPPORTUNITY: "机会",
};

export const kindRoutes: Record<ItemKind, string> = {
  QUOTE: "/quotes",
  PRODUCT: "/products",
  COMPETITOR: "/competitors",
  CONTENT: "/contents",
  KOL: "/kols",
  RISK: "/risks",
  HYPOTHESIS: "/hypotheses",
  OPPORTUNITY: "/opportunities",
};

export const claimTypeLabels = {
  FACT: "事实",
  VERBATIM: "用户原话",
  INFERENCE: "推断",
  HYPOTHESIS: "假设",
  VALIDATED_CONCLUSION: "已验证结论",
} as const;

export const hypothesisStatusLabels = {
  UNVERIFIED: "未验证",
  PARTIALLY_VERIFIED: "部分验证",
  VERIFIED: "已验证",
  REJECTED: "被推翻",
} as const;

export const opportunityStageLabels = {
  OBSERVE: "观察",
  VALIDATE: "验证",
  PRODUCT_TEST: "测试产品",
  ENTER: "正式进入",
  STOP: "停止",
} as const;

export const riskLevelLabels = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
  EXTREME: "极高",
} as const;

export const contentCategoryLabels = {
  IDENTITY_RESONANCE: "身份共鸣型",
  PAIN_POINT: "痛点型",
  STORY: "故事型",
  TUTORIAL: "教程型",
  CONTROVERSIAL: "争议观点型",
  GROUP_MEME: "群体梗型",
  PRODUCT_DEMO: "产品演示型",
  OTHER: "其他",
} as const;

export const triStateLabels = { YES: "是", NO: "否", UNKNOWN: "未知" } as const;
