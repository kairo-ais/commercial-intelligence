import { NextResponse } from "next/server";
import { persistWeeklySnapshot } from "@/lib/weekly-report";

export async function POST() {
  try { const report = await persistWeeklySnapshot(); return NextResponse.json({ id: report.id }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "生成周报失败" }, { status: 400 }); }
}
