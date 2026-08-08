"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ItemKind } from "@prisma/client";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { commonFormFields, moduleConfigs, type FormField } from "@/lib/module-config";
import { cn } from "@/lib/utils";

function defaultValue(field: FormField, kind: ItemKind) {
  if (field.key === "importanceScore") return "3";
  if (field.key === "claimType") return kind === "QUOTE" ? "VERBATIM" : kind === "HYPOTHESIS" ? "HYPOTHESIS" : "FACT";
  if (field.type === "select") return field.options?.[0]?.value ?? "";
  if (field.type === "date") return new Date().toISOString().slice(0, 10);
  if (field.type === "number") return "0";
  return "";
}

export function RecordDialog({ kind }: { kind: ItemKind }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fields = useMemo(() => [...commonFormFields, ...moduleConfigs[kind].fields], [kind]);

  async function submit(formData: FormData) {
    setSaving(true);
    setError("");
    const body = Object.fromEntries(formData.entries());
    body.kind = kind;
    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "保存失败");
      setOpen(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        新增记录
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle>新增{moduleConfigs[kind].title.replace("数据库", "").replace("库", "")}</DialogTitle>
          <DialogDescription>来源、原始内容与分析判断将分别保存。带 * 的字段必填。</DialogDescription>
        </DialogHeader>
        <form action={submit} className="flex min-h-0 flex-col overflow-hidden">
          <div className="data-grid-scrollbar grid max-h-[68vh] grid-cols-1 gap-4 overflow-y-auto px-5 py-4 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.key} className={cn("space-y-1.5", field.type === "textarea" && "sm:col-span-2")}>
                <Label htmlFor={`${kind}-${field.key}`}>
                  {field.label}{field.required ? " *" : ""}
                </Label>
                {field.type === "textarea" ? (
                  <Textarea id={`${kind}-${field.key}`} name={field.key} required={field.required} rows={3} placeholder={field.placeholder} />
                ) : field.type === "select" ? (
                  <select
                    id={`${kind}-${field.key}`}
                    name={field.key}
                    required={field.required}
                    defaultValue={defaultValue(field, kind)}
                    className="h-9 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-teal-600"
                  >
                    {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ) : (
                  <Input
                    id={`${kind}-${field.key}`}
                    name={field.key}
                    type={field.type ?? "text"}
                    required={field.required}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    placeholder={field.placeholder}
                    defaultValue={defaultValue(field, kind)}
                  />
                )}
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input name="isDemo" value="true" type="checkbox" className="size-4 accent-teal-700" />
              标记为 DEMO DATA
            </label>
            {error ? <p className="text-sm text-red-700 sm:col-span-2">{error}</p> : null}
          </div>
          <DialogFooter className="m-0 rounded-none">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button type="submit" disabled={saving}>{saving ? "保存中..." : "保存记录"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
