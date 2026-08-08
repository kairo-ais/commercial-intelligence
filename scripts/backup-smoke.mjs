const backupResponse = await fetch("http://localhost:3000/api/backup");
if (!backupResponse.ok) throw new Error(`Backup failed: ${backupResponse.status}`);
const backup = await backupResponse.json();
if (backup.format !== "commercial-intelligence-backup" || backup.schemaVersion !== 1) throw new Error("Invalid backup metadata");
if (!backup.tables.ResearchItem?.length) throw new Error("Backup has no intelligence records");

const restoreResponse = await fetch("http://localhost:3000/api/restore", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(backup),
});
const restore = await restoreResponse.json();
if (!restoreResponse.ok) throw new Error(`Restore failed: ${restore.error}`);

const pageResponse = await fetch("http://localhost:3000/quotes");
if (!pageResponse.ok || !(await pageResponse.text()).includes("用户原话库")) throw new Error("Application unavailable after restore");
console.log(`Backup restore smoke passed: ${backup.tables.ResearchItem.length} records, emergency backup ${restore.emergencyBackup}`);
