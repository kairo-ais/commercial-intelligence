import Link from "next/link";
import type { ItemKind } from "@prisma/client";
import { ArrowLeftRight, Upload } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { IntelligenceTable } from "@/components/data/intelligence-table";
import { RecordDialog } from "@/components/domain/record-dialog";
import { Button } from "@/components/ui/button";
import { moduleConfigs } from "@/lib/module-config";
import { getModuleRows } from "@/lib/records";

export async function ModulePage({ kind }: { kind: ItemKind }) {
  const config = moduleConfigs[kind];
  const rows = await getModuleRows(kind);
  return (
    <div>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            {kind === "COMPETITOR" ? (
              <Button variant="outline" nativeButton={false} render={<Link href="/competitors/compare" />}><ArrowLeftRight />横向对比</Button>
            ) : null}
            <Button variant="outline" nativeButton={false} render={<Link href={`/settings/data?kind=${kind}`} />}><Upload />导入 CSV</Button>
            <RecordDialog kind={kind} />
          </>
        }
      />
      <IntelligenceTable rows={rows} columns={config.columns} />
    </div>
  );
}
