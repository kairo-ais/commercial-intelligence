import { NextResponse } from "next/server";
import { RelationType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
  relationType: z.nativeEnum(RelationType),
  note: z.string().optional(),
}).refine((value) => value.sourceId !== value.targetId, "不能关联记录自身");

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const relation = await prisma.itemRelation.create({ data: input });
    for (const itemId of [input.sourceId, input.targetId]) {
      const opportunity = await prisma.opportunity.findUnique({ where: { itemId } });
      if (opportunity) {
        const count = await prisma.itemRelation.count({
          where: { OR: [{ sourceId: itemId }, { targetId: itemId }], relationType: { in: ["EVIDENCE_FOR", "EVIDENCE_AGAINST", "SUPPORTS", "CONTRADICTS"] } },
        });
        await prisma.opportunity.update({ where: { itemId }, data: { evidenceCount: count } });
      }
    }
    return NextResponse.json({ id: relation.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "关联失败" }, { status: 400 });
  }
}
