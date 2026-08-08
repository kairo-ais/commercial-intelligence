import { NextResponse } from "next/server";
import { ClaimType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({ itemId: z.string().min(1), type: z.nativeEnum(ClaimType), content: z.string().trim().min(1), confidence: z.coerce.number().int().min(0).max(100).optional() });

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const claim = await prisma.claim.create({ data: input });
    return NextResponse.json({ id: claim.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "添加判断失败" }, { status: 400 });
  }
}
