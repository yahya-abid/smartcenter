import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  studentId: z.string().min(1),
  groupId: z.string().min(1),
  date: z.string().min(1),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]).default("PRESENT"),
  notes: z.string().optional(),
});

const bulkSchema = z.object({
  groupId: z.string().min(1),
  date: z.string().min(1),
  records: z.array(
    z.object({
      studentId: z.string().min(1),
      status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
    })
  ),
});

async function getCenterId(userId: string) {
  const membership = await prisma.centerUser.findFirst({
    where: { clerkUserId: userId },
    select: { centerId: true },
  });

  return membership?.centerId ?? null;
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const centerId = await getCenterId(userId);

  if (!centerId) {
    return NextResponse.json({ error: "No center found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const groupId = searchParams.get("groupId");
  const date = searchParams.get("date");

  const attendances = await prisma.attendance.findMany({
    where: {
      centerId,
      ...(groupId && { groupId }),
      ...(date && { date: new Date(date) }),
    },
    include: {
      student: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      group: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      date: "desc",
    },
  });

  return NextResponse.json(attendances);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const centerId = await getCenterId(userId);

  if (!centerId) {
    return NextResponse.json({ error: "No center found" }, { status: 404 });
  }

  const body = await req.json();

  if (body.records) {
    const parsed = bulkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { groupId, date, records } = parsed.data;
    const parsedDate = new Date(date);

    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        centerId,
        isActive: true,
      },
      include: {
        enrollments: {
          where: {
            isActive: true,
          },
          select: {
            studentId: true,
          },
        },
      },
    });

    if (!group) {
      return NextResponse.json(
        { error: "Group not found in this center" },
        { status: 404 }
      );
    }

    const enrolledStudentIds = new Set(
      group.enrollments.map((enrollment) => enrollment.studentId)
    );

    const invalidRecord = records.find(
      (record) => !enrolledStudentIds.has(record.studentId)
    );

    if (invalidRecord) {
      return NextResponse.json(
        { error: "One or more students are not enrolled in this group" },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      records.map((record) =>
        prisma.attendance.upsert({
          where: {
            studentId_groupId_date: {
              studentId: record.studentId,
              groupId,
              date: parsedDate,
            },
          },
          update: {
            status: record.status,
          },
          create: {
            centerId,
            groupId,
            date: parsedDate,
            studentId: record.studentId,
            status: record.status,
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      count: records.length,
    });
  }

  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { date, ...rest } = parsed.data;

  const record = await prisma.attendance.create({
    data: {
      ...rest,
      centerId,
      date: new Date(date),
    },
  });

  return NextResponse.json(record, { status: 201 });
}