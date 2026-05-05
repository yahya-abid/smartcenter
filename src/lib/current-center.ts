import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function getCurrentCenterId() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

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