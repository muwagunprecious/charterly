import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";

export async function GET() {
  const auth = await requireApiAuth(["BUYER", "SELLER", "PROFESSIONAL", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const items = await prisma.savedBusiness.findMany({
    where: { userId: auth.user.id },
    include: {
      listing: {
        include: {
          business: {
            include: {
              country: true,
              category: true,
              licences: { include: { regulator: true }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["BUYER", "SELLER", "PROFESSIONAL", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { listingId, notes } = (await request.json()) as { listingId?: string; notes?: string };
  if (!listingId) {
    return NextResponse.json({ error: "listingId is required" }, { status: 400 });
  }

  const saved = await prisma.savedBusiness.upsert({
    where: {
      userId_listingId: {
        userId: auth.user.id,
        listingId,
      },
    },
    update: { notes: notes ?? undefined },
    create: { userId: auth.user.id, listingId, notes: notes ?? null },
  });

  return NextResponse.json({ saved }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["BUYER", "SELLER", "PROFESSIONAL", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const listingId = searchParams.get("listingId");
  if (!listingId) {
    return NextResponse.json({ error: "listingId is required" }, { status: 400 });
  }

  await prisma.savedBusiness.deleteMany({
    where: { userId: auth.user.id, listingId },
  });

  return NextResponse.json({ ok: true });
}
