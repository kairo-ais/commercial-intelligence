import { NextResponse } from "next/server";
import { HypothesisStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  hypothesisId: z.string().min(1), method: z.string().trim().min(1), cost: z.string().optional(), cycle: z.string().optional(),
  metric: z.string().optional(), result: z.string().trim().min(1), outcome: z.nativeEnum(HypothesisStatus),
});

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const validation = await prisma.$transaction(async (tx) => {
      const created = await tx.validationRecord.create({ data: input });
      await tx.hypothesis.update({ where: { itemId: input.hypothesisId }, data: { status: input.outcome, verificationResult: input.result } });
      return created;
    });
    return NextResponse.json({ id: validation.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "保存验证结果失败" }, { status: 400 });
  }
}
