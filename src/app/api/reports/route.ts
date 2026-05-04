import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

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
  const type = searchParams.get("type") ?? "overview";
  const month = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()));

  if (type === "financial") {
    const payments = await prisma.payment.groupBy({
      by: ["status"],
      where: { centerId, month, year },
      _sum: { amount: true },
      _count: true,
    });
    return NextResponse.json({ month, year, payments });
  }

  if (type === "attendance") {
    const stats = await prisma.attendance.groupBy({
      by: ["status"],
      where: {
        centerId,
        date: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1),
        },
      },
      _count: true,
    });
    return NextResponse.json({ month, year, stats });
  }

  // Overview
  const [students, teachers, groups, paidPayments] = await Promise.all([
    prisma.student.count({ where: { centerId, isActive: true } }),
    prisma.teacher.count({ where: { centerId, isActive: true } }),
    prisma.group.count({ where: { centerId, isActive: true } }),
    prisma.payment.aggregate({
      where: { centerId, month, year, status: "PAID" },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  return NextResponse.json({
    students,
    teachers,
    groups,
    currentMonth: { month, year, totalPaid: paidPayments._sum.amount ?? 0, count: paidPayments._count },
  });
}
