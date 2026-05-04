import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

async function getCenterId(userId: string) {
  const membership = await prisma.centerUser.findFirst({ where: { clerkUserId: userId } });
  return membership?.centerId ?? null;
}

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";

  const students = await prisma.student.findMany({
    where: {
      centerId,
      isActive: true,
      ...(query && {
        OR: [
          { firstName: { contains: query, mode: "insensitive" } },
          { lastName: { contains: query, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(students);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const centerId = await getCenterId(userId);
  if (!centerId) return NextResponse.json({ error: "No center found" }, { status: 404 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { dateOfBirth, ...rest } = parsed.data;
  const student = await prisma.student.create({
    data: {
      ...rest,
      centerId,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
    },
  });

  return NextResponse.json(student, { status: 201 });
}
