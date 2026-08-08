"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Papa from "papaparse";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, ExternalLink, Search } from "lucide-react";
import type { ModuleColumn } from "@/lib/module-config";
import type { TableRow } from "@/lib/records";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SortState = { key: string; direction: "asc" | "desc" };

function sortIcon(column: string, sort: SortState) {
  if (sort.key !== column) return <ArrowUpDown className="size-3.5 text-zinc-400" />;
  return sort.direction === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />;
}

function exportCsv(rows: TableRow[], columns: ModuleColumn[]) {
  const data = rows.map((row) => ({
    id: row.id,
    标题: row.title,
    摘要: row.summary,
    重要性: row.importanceScore,
    标签: row.tags.join(","),
    原始来源: row.sourceUrl,
    "DEMO DATA": row.isDemo ? "YES" : "NO",
    ...Object.fromEntries(columns.map((column) => [column.label, row.values[column.key] ?? ""])),
  }));
  const csv = `\uFEFF${Papa.unparse(data)}`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = `intelligence-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function IntelligenceTable({ rows, columns }: { rows: TableRow[]; columns: ModuleColumn[] }) {
  const [query, setQuery] = useState("");
  const [demoMode, setDemoMode] = useState<"all" | "real" | "demo">("all");
  const [tagFilter, setTagFilter] = useState("");
  const [sort, setSort] = useState<SortState>({ key: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("zh-CN");
    const result = rows.filter((row) => {
      const matchesDemo = demoMode === "all" || (demoMode === "demo" ? row.isDemo : !row.isDemo);
      const haystack = [row.title, row.summary, row.tags.join(" "), ...Object.values(row.values)].join(" ").toLocaleLowerCase("zh-CN");
      const matchesTag = !tagFilter || row.tags.includes(tagFilter);
      return matchesDemo && matchesTag && (!normalized || haystack.includes(normalized));
    });
    return result.sort((a, b) => {
      const av = sort.key === "title" || sort.key === "createdAt" || sort.key === "importanceScore"
        ? a[sort.key] : a.values[sort.key];
      const bv = sort.key === "title" || sort.key === "createdAt" || sort.key === "importanceScore"
        ? b[sort.key] : b.values[sort.key];
      const comparison = typeof av === "number" && typeof bv === "number"
        ? av - bv : String(av ?? "").localeCompare(String(bv ?? ""), "zh-CN");
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [demoMode, query, rows, sort, tagFilter]);

  const tagOptions = useMemo(() => Array.from(new Set(rows.flatMap((row) => row.tags))).sort((a, b) => a.localeCompare(b, "zh-CN")), [rows]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize);

  function sortBy(key: string) {
    setSort((current) => ({ key, direction: current.key === key && current.direction === "asc" ? "desc" : "asc" }));
  }

  async function patch(id: string, data: Record<string, string | number>) {
    await fetch(`/api/items/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  }

  return (
    <section className="overflow-hidden rounded-md border bg-white">
      <div className="flex flex-col gap-3 border-b p-3 md:flex-row md:items-center">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className="pl-8" placeholder="在当前数据库中筛选" />
        </div>
        <div className="flex items-center gap-2">
          <select value={tagFilter} onChange={(event) => { setTagFilter(event.target.value); setPage(1); }} className="h-8 max-w-36 rounded-md border bg-white px-2 text-xs">
            <option value="">全部标签</option>
            {tagOptions.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
          <select value={demoMode} onChange={(event) => { setDemoMode(event.target.value as typeof demoMode); setPage(1); }} className="h-8 rounded-md border bg-white px-2 text-xs">
            <option value="all">全部数据</option>
            <option value="real">仅真实数据</option>
            <option value="demo">仅 DEMO DATA</option>
          </select>
          <Button variant="outline" size="sm" onClick={() => exportCsv(filtered, columns)}>
            <Download className="size-3.5" /> 导出当前结果
          </Button>
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} 条记录</span>
      </div>
      <div className="data-grid-scrollbar overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-sm">
          <thead className="bg-zinc-50 text-xs text-zinc-600">
            <tr>
              <th className="w-[250px] border-b px-3 py-2 text-left font-medium">
                <button onClick={() => sortBy("title")} className="flex items-center gap-1.5">标题 {sortIcon("title", sort)}</button>
              </th>
              {columns.map((column) => (
                <th key={column.key} className="min-w-[120px] border-b px-3 py-2 text-left font-medium">
                  <button onClick={() => sortBy(column.key)} className="flex items-center gap-1.5">{column.label}{sortIcon(column.key, sort)}</button>
                </th>
              ))}
              <th className="w-24 border-b px-3 py-2 text-left font-medium">重要性</th>
              <th className="w-16 border-b px-3 py-2 text-center font-medium">来源</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="group border-b last:border-0 hover:bg-zinc-50/70">
                <td className="px-3 py-2.5 align-top">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <Link href={`/items/${row.id}`} className="font-medium text-zinc-900 hover:text-teal-700 hover:underline">{row.title}</Link>
                      <div className="mt-1 line-clamp-1 text-xs text-muted-foreground">{row.summary || "无摘要"}</div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {row.isDemo ? <Badge variant="outline" className="border-amber-300 bg-amber-50 text-[10px] text-amber-800">DEMO DATA</Badge> : null}
                        {row.tags.slice(0, 2).map((tag) => <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>)}
                      </div>
                    </div>
                  </div>
                </td>
                {columns.map((column) => (
                  <td key={column.key} className="max-w-[220px] px-3 py-2.5 align-top text-xs leading-5 text-zinc-700">
                    <span className="line-clamp-2">{row.values[column.key] ?? "-"}</span>
                  </td>
                ))}
                <td className="px-3 py-2.5 align-top">
                  <input
                    aria-label={`${row.title} 的重要性评分`}
                    type="number" min="0" max="5" defaultValue={row.importanceScore}
                    onBlur={(event) => patch(row.id, { importanceScore: Number(event.target.value) })}
                    className="h-7 w-14 rounded border bg-white px-2 text-center text-xs focus:border-teal-600 focus:outline-none"
                  />
                </td>
                <td className="px-3 py-2.5 text-center align-top">
                  {row.sourceUrl ? (
                    <a href={row.sourceUrl} target="_blank" rel="noreferrer" title="打开原始来源" className="inline-flex size-7 items-center justify-center rounded hover:bg-zinc-100">
                      <ExternalLink className="size-3.5 text-teal-700" />
                    </a>
                  ) : <span className="text-zinc-300">-</span>}
                </td>
              </tr>
            ))}
            {!visible.length ? <tr><td colSpan={columns.length + 3} className="h-32 text-center text-sm text-muted-foreground">没有符合条件的记录</td></tr> : null}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t bg-zinc-50/60 px-3 py-2">
        <span className="text-xs text-muted-foreground">第 {Math.min(page, pages)} / {pages} 页</span>
        <div className="flex gap-1">
          <Button variant="outline" size="icon-sm" title="上一页" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft /></Button>
          <Button variant="outline" size="icon-sm" title="下一页" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))}><ChevronRight /></Button>
        </div>
      </div>
    </section>
  );
}
