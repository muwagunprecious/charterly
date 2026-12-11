import { NextResponse } from "next/server";
import type { OfferStatus } from "@prisma/client";
import { requireApiAuth } from "@/modules/auth/session";
import { respondToIndicativeOffer } from "@/modules/offers/offer.service";
import { prisma } from "@/lib/db";

const VALID_STATUSES = new Set<OfferStatus>([
  "UNDER_REVIEW",
  "CLARIFICATION_REQUESTED",
  "COUNTERED",
  "ACCEPTED_FOR_DISCUSSION",
  "REJECTED",
  "WITHDRAWN",
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAuth(["BUYER", "SELLER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      action?: "RESPOND" | "MESSAGE";
      newStatus?: OfferStatus;
      notes?: string;
      counterAmountUsd?: number;
      counterSharesPercent?: number;
      counterTimeline?: string;
    };

    if (body.action === "MESSAGE") {
      if (!body.notes || body.notes.trim().length < 2) {
        return NextResponse.json({ error: "Message text is required" }, { status: 400 });
      }
      const offer = await prisma.offer.findUnique({
        where: { id },
        include: { listing: { include: { business: true } } },
      });
      if (!offer) {
        return NextResponse.json({ error: "Offer not found" }, { status: 404 });
      }
      const isParticipant =
        offer.buyerId === auth.user.id ||
        offer.listing.business.ownerId === auth.user.id ||
        auth.user.role === "ADMIN";
      if (!isParticipant) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const msg = await prisma.negotiationMessage.create({
        data: {
          offerId: offer.id,
          senderId: auth.user.id,
          body: body.notes.trim(),
        },
      });
      return NextResponse.json({ message: msg }, { status: 201 });
    }

    if (!body.newStatus || !VALID_STATUSES.has(body.newStatus)) {
      return NextResponse.json({ error: "Valid offer status transition required" }, { status: 400 });
    }

    const updated = await respondToIndicativeOffer({
      offerId: id,
      actorId: auth.user.id,
      isAdmin: auth.user.role === "ADMIN",
      newStatus: body.newStatus,
      notes: body.notes?.trim() || "Status updated",
      counterAmountUsd: body.counterAmountUsd,
      counterSharesPercent: body.counterSharesPercent,
      counterTimeline: body.counterTimeline,
      ipAddress: request.headers.get("x-forwarded-for") ?? "local",
    });

    return NextResponse.json({ offer: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update offer";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
