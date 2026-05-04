import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) throw new Error("CLERK_WEBHOOK_SECRET missing");

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const body = await req.text();
  const wh = new Webhook(webhookSecret);

  let event: { type: string; data: Record<string, unknown> };
  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "organization.created") {
    const org = event.data as { id: string; name: string; created_by: string };
    const slug = slugify(org.name);

    await prisma.center.create({
      data: {
        clerkOrgId: org.id,
        name: org.name,
        slug,
        users: {
          create: { clerkUserId: org.created_by, role: "OWNER" },
        },
      },
    });
  }

  if (event.type === "organizationMembership.created") {
    const membership = event.data as {
      organization: { id: string };
      public_user_data: { user_id: string };
      role: string;
    };
    const center = await prisma.center.findUnique({
      where: { clerkOrgId: membership.organization.id },
    });
    if (center) {
      await prisma.centerUser.upsert({
        where: {
          clerkUserId_centerId: {
            clerkUserId: membership.public_user_data.user_id,
            centerId: center.id,
          },
        },
        update: {},
        create: {
          clerkUserId: membership.public_user_data.user_id,
          centerId: center.id,
          role: "SECRETARY",
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
