import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveProject } from "@/lib/records";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const project = await getActiveProject();
    const tag = await prisma.tag.findFirst({
      where: { id, projectId: project.id },
      include: { _count: { select: { items: true } } },
    });

    if (!tag) {
      return NextResponse.json({ error: "标签不存在" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.tag.delete({ where: { id: tag.id } }),
      prisma.auditLog.create({
        data: {
          projectId: project.id,
          action: "DELETE_TAG",
          oldValue: JSON.stringify({
            name: tag.name,
            category: tag.category,
            removedAssociations: tag._count.items,
          }),
        },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      removedAssociations: tag._count.items,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "删除标签失败" },
      { status: 400 },
    );
  }
}
