import type { ItemKind } from "@prisma/client";
import { PageHeader } from "@/components/layout/page-header";
import { DataManager } from "@/components/domain/data-manager";
import { moduleConfigs } from "@/lib/module-config";

export default async function DataPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const initialKind = kind && kind in moduleConfigs ? kind as ItemKind : "QUOTE";
  return <div><PageHeader title="数据管理" description="批量导入、导出、备份和恢复本地情报数据库。" /><DataManager initialKind={initialKind} /></div>;
}
