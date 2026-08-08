import { PageHeader } from "@/components/layout/page-header";
import { TagManager } from "@/components/domain/tag-manager";
import { getActiveProject } from "@/lib/records";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const project = await getActiveProject();
  const tags = await prisma.tag.findMany({ where: { projectId: project.id }, include: { _count: { select: { items: true } } }, orderBy: [{ category: "asc" }, { name: "asc" }] });
  return <div><PageHeader title="标签管理" description="统一维护需求、痛点、购买行为、人群、场景、产品、内容、风险和平台词典。" /><TagManager tags={tags.map((tag) => ({ id: tag.id, name: tag.name, category: tag.category, count: tag._count.items }))} /></div>;
}
