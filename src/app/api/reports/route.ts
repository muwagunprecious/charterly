import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";

export async function POST(request: Request) {
  const auth = await requireApiAuth(["BUYER", "SELLER", "PROFESSIONAL", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    listingId?: string;
    reason?: string;
    details?: string;
  };

  if (!body.listingId || !body.reason || !body.details || body.details.trim().length < 10) {
    return NextResponse.json(
      { error: "listingId, reason, and detailed explanation (10+ chars) are required" },
      { status: 400 }
    );
  }

  const report = await prisma.report.create({
    data: {
      listingId: body.listingId,
      reporterId: auth.user.id,
      reason: body.reason.trim(),
      details: body.details.trim(),
      status: "OPEN",
    },
  });

  return NextResponse.json({ report }, { status: 201 });
}
