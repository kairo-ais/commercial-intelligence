import { NextResponse } from "next/server";
import { TagCategory } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActiveProject } from "@/lib/records";

const schema = z.object({ name: z.string().trim().min(1), category: z.nativeEnum(TagCategory) });

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const project = await getActiveProject();
    const tag = await prisma.tag.upsert({ where: { projectId_name: { projectId: project.id, name: input.name } }, update: { category: input.category }, create: { projectId: project.id, ...input } });
    return NextResponse.json(tag);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "保存标签失败" }, { status: 400 });
  }
}
