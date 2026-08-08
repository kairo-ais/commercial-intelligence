import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";

export const backupTables = [
  "ResearchProject", "Source", "Tag", "ResearchItem", "UserQuote", "Product", "Competitor", "ContentRecord",
  "KolProfile", "PlatformRisk", "Hypothesis", "Opportunity", "ItemSource", "ItemTag", "ItemRelation", "Claim",
  "ValidationRecord", "WeeklyReport", "AuditLog", "ImportJob",
] as const;

export type BackupFile = {
  format: "commercial-intelligence-backup";
  schemaVersion: 1;
  exportedAt: string;
  tables: Record<string, Array<Record<string, unknown>>>;
};

export async function createBackup(): Promise<BackupFile> {
  const tables: BackupFile["tables"] = {};
  for (const table of backupTables) {
    tables[table] = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`SELECT * FROM "${table}"`);
  }
  return { format: "commercial-intelligence-backup", schemaVersion: 1, exportedAt: new Date().toISOString(), tables };
}

export function stringifyBackup(backup: BackupFile) {
  return JSON.stringify(backup, (_key, value) => typeof value === "bigint" ? value.toString() : value, 2);
}

export function validateBackup(value: unknown): asserts value is BackupFile {
  if (!value || typeof value !== "object") throw new Error("备份文件不是有效 JSON 对象");
  const candidate = value as Partial<BackupFile>;
  if (candidate.format !== "commercial-intelligence-backup" || candidate.schemaVersion !== 1 || !candidate.tables) {
    throw new Error("备份格式或版本不受支持");
  }
  for (const table of backupTables) {
    if (!Array.isArray(candidate.tables[table])) throw new Error(`备份缺少数据表：${table}`);
  }
}

export async function saveEmergencyBackup() {
  const directory = path.join(process.cwd(), "backups");
  await mkdir(directory, { recursive: true });
  const fileName = `pre-restore-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  const target = path.join(directory, fileName);
  await writeFile(target, stringifyBackup(await createBackup()), "utf8");
  return target;
}

export async function restoreBackup(backup: BackupFile) {
  validateBackup(backup);
  await prisma.$transaction(async (tx) => {
    for (const table of [...backupTables].reverse()) {
      await tx.$executeRawUnsafe(`DELETE FROM "${table}"`);
    }
    for (const table of backupTables) {
      const columnsInfo = await tx.$queryRawUnsafe<Array<{ name: string }>>(`PRAGMA table_info("${table}")`);
      const allowed = new Set(columnsInfo.map((column) => column.name));
      for (const row of backup.tables[table]) {
        const columns = Object.keys(row).filter((column) => allowed.has(column) && /^[A-Za-z0-9_]+$/.test(column));
        if (!columns.length) continue;
        const quoted = columns.map((column) => `"${column}"`).join(", ");
        const placeholders = columns.map(() => "?").join(", ");
        await tx.$executeRawUnsafe(`INSERT INTO "${table}" (${quoted}) VALUES (${placeholders})`, ...columns.map((column) => row[column]));
      }
    }
  }, { timeout: 60_000 });
}
