import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { receiptQueue } from "@/jobs/queues";
import { z } from "zod";

const createSchema = z.object({
  studentId: z.string(),
  amount: z.number().positive(),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  method: z.enum(["CASH", "BANK_TRANSFER", "CHECK", "ONLINE"]).default("CASH"),
  notes: z.string().optional(),
});

async function getCenterId(userId: string) {
  const m = await prisma.centerUser.findFirst({ where: { clerkUserId: userId } });
  return m?.centerId ?? null;
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");

  const payments = await prisma.payment.findMany({
    where: {
      centerId,
      ...(month && { month: parseInt(month) }),
      ...(year && { year: parseInt(year) }),
    },
    include: { student: { select: { firstName: true, lastName: true } }, receipt: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(payments);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const payment = await prisma.payment.create({
    data: { ...parsed.data, centerId, status: "PAID", paidAt: new Date() },
  });

  // Queue receipt generation
  await receiptQueue.add("generate", { paymentId: payment.id, centerId });

  return NextResponse.json(payment, { status: 201 });
}
