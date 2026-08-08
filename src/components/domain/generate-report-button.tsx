"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GenerateReportButton() {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function generate() { setBusy(true); await fetch("/api/reports", { method: "POST" }); setBusy(false); router.refresh(); }
  return <Button onClick={generate} disabled={busy}><RefreshCcw />{busy ? "生成中..." : "生成本周情报周报"}</Button>;
}
