import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { offerCreateSchema } from "@/modules/businesses/listing.schemas";
import { submitIndicativeOffer } from "@/modules/offers/offer.service";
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

  const offers = await prisma.offer.findMany({
    where,
    include: {
      listing: {
        include: {
          business: { include: { country: true, category: true } },
        },
      },
      buyer: { select: { id: true, fullName: true, email: true } },
      revisions: { orderBy: { revisionNumber: "desc" } },
      negotiations: {
        include: { sender: { select: { id: true, fullName: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ offers });
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["BUYER", "ADMIN"], "offers:create");
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rl = checkRateLimit(`offer:${auth.user.id}`, 10, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded for offers" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = offerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const offer = await submitIndicativeOffer({
      listingId: parsed.data.listingId,
      buyerId: auth.user.id,
      offerAmountUsd: parsed.data.offerAmountUsd,
      dealStructure: parsed.data.dealStructure,
      sharesSoughtPercent: parsed.data.sharesSoughtPercent,
      proposedTimeline: parsed.data.proposedTimeline,
      fundingSource: parsed.data.fundingSource,
      buyerBackground: parsed.data.buyerBackground,
      messageToSeller: parsed.data.messageToSeller,
      ipAddress: request.headers.get("x-forwarded-for") ?? "local",
    });

    return NextResponse.json({ offer }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Offer submission failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
