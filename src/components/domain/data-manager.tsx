"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ItemKind } from "@prisma/client";
import Papa from "papaparse";
import { DatabaseBackup, Download, FileUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { commonFormFields, moduleConfigs } from "@/lib/module-config";
import { itemKindLabels } from "@/lib/constants";

const kinds = Object.keys(moduleConfigs) as ItemKind[];
const aliases: Record<string, string> = {
  "名称": "title", "标题": "title", "产品名称": "title", "品牌名": "title", "假设名称": "title", "机会名称": "title",
  "原话": "originalText", "原始链接": "sourceUrl", "标签": "tags", "摘要": "summary", "重要性": "importanceScore",
};

function downloadText(content: string, name: string, type: string) {
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([content], { type })); link.download = name; link.click(); URL.revokeObjectURL(link.href);
}

export function DataManager({ initialKind }: { initialKind: ItemKind }) {
  const router = useRouter();
  const [kind, setKind] = useState<ItemKind>(initialKind);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importState, setImportState] = useState("");
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [restoreState, setRestoreState] = useState("");
  const fields = useMemo(() => [...commonFormFields, ...moduleConfigs[kind].fields], [kind]);

  function template() {
    const headers = fields.map((field) => field.label.replace(" *", ""));
    downloadText(`\uFEFF${Papa.unparse([Object.fromEntries(headers.map((header) => [header, ""]))])}`, `${kind.toLowerCase()}-import-template.csv`, "text/csv;charset=utf-8");
  }

  async function importCsv() {
    if (!csvFile) return;
    setImportState("正在解析 CSV...");
    const text = await csvFile.text();
    const result = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    if (result.errors.length) { setImportState(`解析失败：${result.errors[0].message}`); return; }
    const labelMap = new Map(fields.map((field) => [field.label.replace(" *", ""), field.key]));
    let success = 0; const errors: string[] = [];
    for (let index = 0; index < result.data.length; index += 1) {
      const row = result.data[index]; const body: Record<string, string> = { kind };
      for (const [header, value] of Object.entries(row)) {
        const normalized = header.replace(/^\uFEFF/, "").trim();
        const key = aliases[normalized] ?? labelMap.get(normalized) ?? normalized;
        body[key] = value;
      }
      if (!body.title) body.title = body.originalText?.slice(0, 60) || `导入记录 ${index + 1}`;
      if (!body.claimType) body.claimType = kind === "QUOTE" ? "VERBATIM" : kind === "HYPOTHESIS" ? "HYPOTHESIS" : "FACT";
      if (!body.importanceScore) body.importanceScore = "3";
      const response = await fetch("/api/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (response.ok) success += 1; else { const error = await response.json(); errors.push(`第 ${index + 2} 行：${error.error ?? "失败"}`); }
    }
    setImportState(`导入完成：成功 ${success} 条，失败 ${errors.length} 条${errors.length ? `；${errors.slice(0, 3).join("；")}` : ""}`);
    router.refresh();
  }

  async function restore() {
    if (!restoreFile || !confirmed) return;
    setRestoreState("正在校验并恢复...");
    try {
      const parsed = JSON.parse(await restoreFile.text());
      const response = await fetch("/api/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "恢复失败");
      setRestoreState(`恢复完成。恢复前自动备份：${result.emergencyBackup}`); router.refresh();
    } catch (cause) { setRestoreState(cause instanceof Error ? cause.message : "恢复失败"); }
  }

  return <div className="grid gap-5 xl:grid-cols-2">
    <section className="rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">CSV 批量导入</h2><p className="mt-1 text-xs text-muted-foreground">支持中英文字段名；每行独立校验，错误不会阻止其他行导入。</p></div><div className="space-y-4 p-4">
      <div className="flex flex-col gap-2 sm:flex-row"><select value={kind} onChange={(event) => setKind(event.target.value as ItemKind)} className="h-9 flex-1 rounded-md border bg-white px-3 text-sm">{kinds.map((value) => <option key={value} value={value}>{itemKindLabels[value]}</option>)}</select><Button variant="outline" onClick={template}><Download />下载模板</Button></div>
      <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-zinc-50 p-4 text-center hover:bg-zinc-100"><FileUp className="mb-2 size-5 text-teal-700" /><span className="text-sm font-medium">{csvFile?.name ?? "选择 CSV 文件"}</span><span className="mt-1 text-xs text-muted-foreground">原始来源和原话字段不会被摘要覆盖</span><input type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => setCsvFile(event.target.files?.[0] ?? null)} /></label>
      <Button disabled={!csvFile} onClick={importCsv}>开始导入 {itemKindLabels[kind]}</Button>{importState ? <p className="text-sm leading-6 text-zinc-700">{importState}</p> : null}
    </div></section>

    <section className="rounded-md border bg-white"><div className="border-b px-4 py-3"><h2 className="text-sm font-semibold">JSON 全库备份</h2><p className="mt-1 text-xs text-muted-foreground">包含项目、情报、来源、标签、关联、判断、验证和周报。</p></div><div className="space-y-4 p-4"><div className="flex items-start gap-3 rounded-md bg-teal-50 p-3"><DatabaseBackup className="mt-0.5 size-5 text-teal-700" /><div><div className="text-sm font-medium text-teal-950">版本化完整备份</div><p className="mt-1 text-xs leading-5 text-teal-800">下载文件带 schemaVersion，可用于本机恢复或迁移。</p></div></div><Button nativeButton={false} render={<a href="/api/backup" download />}><Download />一键下载 JSON 备份</Button></div></section>

    <section className="rounded-md border border-red-200 bg-white xl:col-span-2"><div className="border-b border-red-100 px-4 py-3"><div className="flex items-center gap-2"><h2 className="text-sm font-semibold">从 JSON 恢复</h2><Badge className="bg-red-100 text-red-800 hover:bg-red-100">会替换当前数据库</Badge></div><p className="mt-1 text-xs text-muted-foreground">系统会先把当前数据库自动备份到项目的 backups 目录，然后再执行恢复。</p></div><div className="grid gap-4 p-4 md:grid-cols-[1fr_auto]"><label className="flex h-10 cursor-pointer items-center rounded-md border bg-zinc-50 px-3 text-sm"><span className="truncate">{restoreFile?.name ?? "选择 JSON 备份文件"}</span><input type="file" accept="application/json,.json" className="sr-only" onChange={(event) => setRestoreFile(event.target.files?.[0] ?? null)} /></label><Button variant="destructive" disabled={!restoreFile || !confirmed} onClick={restore}><RotateCcw />执行恢复</Button><label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-0.5 size-4 accent-red-700" /><span>我确认恢复文件来自可信来源，并理解当前数据将被替换。</span></label>{restoreState ? <p className="break-all text-sm leading-6 md:col-span-2">{restoreState}</p> : null}</div></section>
  </div>;
}
