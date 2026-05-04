import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  studentId: z.string(),
  groupId: z.string(),
  date: z.string(),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]).default("PRESENT"),
  notes: z.string().optional(),
});

const bulkSchema = z.object({
  groupId: z.string(),
  date: z.string(),
  records: z.array(
    z.object({
      studentId: z.string(),
      status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
    })
  ),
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
  const groupId = searchParams.get("groupId");
  const date = searchParams.get("date");

  const attendances = await prisma.attendance.findMany({
    where: {
      centerId,
      ...(groupId && { groupId }),
      ...(date && { date: new Date(date) }),
    },
    include: { student: { select: { firstName: true, lastName: true } } },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(attendances);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const body = await req.json();

  // Bulk creation
  if (body.records) {
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

    const { groupId, date, records } = parsed.data;
    const parsedDate = new Date(date);

    await prisma.attendance.createMany({
      data: records.map((r) => ({
        centerId,
        groupId,
        date: parsedDate,
        studentId: r.studentId,
        status: r.status,
      })),
      skipDuplicates: true,
    });

    return NextResponse.json({ success: true, count: records.length });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { date, ...rest } = parsed.data;
  const record = await prisma.attendance.create({
    data: { ...rest, centerId, date: new Date(date) },
  });

  return NextResponse.json(record, { status: 201 });
}
