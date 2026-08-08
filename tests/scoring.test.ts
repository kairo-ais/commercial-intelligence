import { describe, expect, it } from "vitest";
import {
  calculateKolPriority,
  calculateOpportunityScore,
  opportunityLevel,
} from "@/lib/scoring";

describe("机会评分", () => {
  it("汇总四项评分并映射等级", () => {
    const score = calculateOpportunityScore({
      demand: 5,
      purchaseEvidence: 4,
      pain: 4,
      solvability: 4,
    });
    expect(score).toBe(17);
    expect(opportunityLevel(score)).toBe("进入产品验证");
  });

  it("拒绝越界评分", () => {
    expect(() =>
      calculateOpportunityScore({ demand: 6, purchaseEvidence: 1, pain: 1, solvability: 1 }),
    ).toThrow();
  });
});

describe("KOL 合作优先级", () => {
  it("应用风险扣分且不低于零", () => {
    expect(
      calculateKolPriority({ audienceFit: 1, trust: 1, engagement: 1, cooperationEase: 1, riskPenalty: 5 }),
    ).toBe(0);
  });
});
