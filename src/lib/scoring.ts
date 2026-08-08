export type ScoreParts = {
  demand: number;
  purchaseEvidence: number;
  pain: number;
  solvability: number;
};

function validPart(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 5) {
    throw new Error("评分必须是 0 到 5 的整数");
  }
  return value;
}

export function calculateOpportunityScore(parts: ScoreParts) {
  return (
    validPart(parts.demand) +
    validPart(parts.purchaseEvidence) +
    validPart(parts.pain) +
    validPart(parts.solvability)
  );
}

export function opportunityLevel(score: number) {
  if (score >= 16) return "进入产品验证";
  if (score >= 11) return "持续观察";
  if (score >= 6) return "普通信号";
  return "噪音";
}

export function calculateKolPriority(parts: {
  audienceFit: number;
  trust: number;
  engagement: number;
  cooperationEase: number;
  riskPenalty: number;
}) {
  const total =
    validPart(parts.audienceFit) +
    validPart(parts.trust) +
    validPart(parts.engagement) +
    validPart(parts.cooperationEase) -
    validPart(parts.riskPenalty);
  return Math.max(0, total);
}
