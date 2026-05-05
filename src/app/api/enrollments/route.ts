import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  studentId: z.string().min(1),
  groupId: z.string().min(1),
});

async function getCenterId(userId: string) {
  const membership = await prisma.centerUser.findFirst({
    where: {
      clerkUserId: userId,
    },
    select: {
      centerId: true,
    },
  });

  return membership?.centerId ?? null;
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
  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { studentId, groupId } = parsed.data;

  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      centerId,
      isActive: true,
    },
  });

  if (!student) {
    return NextResponse.json(
      { error: "Student not found in this center" },
      { status: 404 }
    );
  }

  const group = await prisma.group.findFirst({
    where: {
      id: groupId,
      centerId,
      isActive: true,
    },
  });

  if (!group) {
    return NextResponse.json(
      { error: "Group not found in this center" },
      { status: 404 }
    );
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: {
      studentId_groupId: {
        studentId,
        groupId,
      },
    },
  });

  if (existingEnrollment) {
    return NextResponse.json(
      { error: "Student already enrolled in this group" },
      { status: 409 }
    );
  }

  const enrollment = await prisma.enrollment.create({
    data: {
      studentId,
      groupId,
    },
  });

  return NextResponse.json(enrollment, { status: 201 });
}