import { createBackup, stringifyBackup } from "@/lib/backup";

export async function GET() {
  const content = stringifyBackup(await createBackup());
  const date = new Date().toISOString().slice(0, 10);
  return new Response(content, { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="commercial-intelligence-${date}.json"` } });
}
