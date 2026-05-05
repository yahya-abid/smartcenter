import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  subjectId: z.string().optional(),
  teacherId: z.string().optional(),
  schedule: z.string().optional(),
  monthlyFee: z.number().default(0),
  maxCapacity: z.number().default(30),
});

async function getCenterId(userId: string) {
  const m = await prisma.centerUser.findFirst({ where: { clerkUserId: userId } });
  return m?.centerId ?? null;
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const groups = await prisma.group.findMany({
    where: { centerId, isActive: true },
    include: {
  subject: true,
  teacher: true,
  enrollments: {
    where: {
      isActive: true,
    },
    include: {
      student: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  },
  _count: {
    select: {
      enrollments: true,
    },
  },
},
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(groups);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const group = await prisma.group.create({ data: { ...parsed.data, centerId } });
  return NextResponse.json(group, { status: 201 });
}
