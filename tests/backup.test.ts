import { describe, expect, it } from "vitest";
import { backupTables, validateBackup } from "@/lib/backup";

describe("JSON 备份格式", () => {
  it("接受完整的版本 1 备份", () => {
    const tables = Object.fromEntries(backupTables.map((table) => [table, []]));
    expect(() => validateBackup({ format: "commercial-intelligence-backup", schemaVersion: 1, exportedAt: new Date().toISOString(), tables })).not.toThrow();
  });
  it("拒绝不完整的备份", () => {
    expect(() => validateBackup({ format: "commercial-intelligence-backup", schemaVersion: 1, tables: {} })).toThrow(/缺少数据表/);
  });
});
