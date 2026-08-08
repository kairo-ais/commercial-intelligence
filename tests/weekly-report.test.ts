import { describe, expect, it } from "vitest";
import { rankText } from "@/lib/weekly-report";

describe("周报频率统计", () => {
  it("忽略空值并按频率排序", () => {
    expect(rankText(["隐私包装", "尺码", "隐私包装", null])).toEqual([{ label: "隐私包装", count: 2 }, { label: "尺码", count: 1 }]);
  });
});
