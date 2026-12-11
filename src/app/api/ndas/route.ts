import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { ndaRequestSchema } from "@/modules/businesses/listing.schemas";
import { createNdaRequest } from "@/modules/nda/nda.service";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["BUYER", "SELLER", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const where =
    auth.user.role === "ADMIN"
      ? {}
      : auth.user.role === "SELLER"
        ? { listing: { business: { ownerId: auth.user.id } } }
        : { buyerId: auth.user.id };

  const requests = await prisma.ndaRequest.findMany({
    where,
    include: {
      listing: {
        include: {
          business: {
            include: { country: true, category: true },
          },
        },
      },
      buyer: { select: { id: true, fullName: true, email: true } },
      documents: { orderBy: { createdAt: "desc" }, take: 1 },
      signatures: { orderBy: { signedAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["BUYER", "ADMIN"], "nda:request");
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const ip = request.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`nda:${auth.user.id}`, 10, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded for NDA requests" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = ndaRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const nda = await createNdaRequest({
      ...parsed.data,
      buyerId: auth.user.id,
      ipAddress: ip,
    });

    return NextResponse.json({ nda }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to submit NDA request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
