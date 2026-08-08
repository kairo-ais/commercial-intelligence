import { NextResponse } from "next/server";
import { restoreBackup, saveEmergencyBackup, validateBackup } from "@/lib/backup";

export async function POST(request: Request) {
  try {
    const backup = await request.json();
    validateBackup(backup);
    const emergencyBackup = await saveEmergencyBackup();
    await restoreBackup(backup);
    return NextResponse.json({ ok: true, emergencyBackup });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "恢复失败" }, { status: 400 });
  }
}
