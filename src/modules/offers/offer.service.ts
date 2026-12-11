import type { DealStructure, OfferStatus } from "@prisma/client";
import { prisma, decimalToNumber } from "@/lib/db";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

const VALID_SELLER_TRANSITIONS: Record<OfferStatus, OfferStatus[]> = {
  DRAFT: [],
  SUBMITTED: ["UNDER_REVIEW", "CLARIFICATION_REQUESTED", "COUNTERED", "ACCEPTED_FOR_DISCUSSION", "REJECTED"],
  UNDER_REVIEW: ["CLARIFICATION_REQUESTED", "COUNTERED", "ACCEPTED_FOR_DISCUSSION", "REJECTED"],
  CLARIFICATION_REQUESTED: ["UNDER_REVIEW", "COUNTERED", "ACCEPTED_FOR_DISCUSSION", "REJECTED"],
  COUNTERED: ["ACCEPTED_FOR_DISCUSSION", "REJECTED"],
  ACCEPTED_FOR_DISCUSSION: ["REJECTED"],
  REJECTED: [],
  WITHDRAWN: [],
};

export async function submitIndicativeOffer(params: {
  listingId: string;
  buyerId: string;
  offerAmountUsd: number;
  dealStructure: DealStructure;
  sharesSoughtPercent: number;
  proposedTimeline: string;
  fundingSource: string;
  buyerBackground: string;
  messageToSeller: string;
  ipAddress?: string | null;
}) {
  const listing = await prisma.businessListing.findUnique({
    where: { id: params.listingId },
    include: { business: true },
  });

  if (!listing) throw new Error("Business listing not found");
  if (listing.business.ownerId === params.buyerId) {
    throw new Error("Sellers cannot submit offers on their own listing");
  }
  if (params.offerAmountUsd <= 0) {
    throw new Error("Offer amount must be positive");
  }

  const offer = await prisma.$transaction(async (tx) => {
    const created = await tx.offer.create({
      data: {
        listingId: params.listingId,
        buyerId: params.buyerId,
        status: "SUBMITTED",
        offerAmountUsd: params.offerAmountUsd,
        originalCurrency: "USD",
        originalOfferAmount: params.offerAmountUsd,
        dealStructure: params.dealStructure,
        sharesSoughtPercent: params.sharesSoughtPercent,
        proposedTimeline: params.proposedTimeline,
        fundingSource: params.fundingSource,
        buyerBackground: params.buyerBackground,
        messageToSeller: params.messageToSeller,
        legalDisclaimerAccepted: true,
      },
    });

    await tx.offerRevision.create({
      data: {
        offerId: created.id,
        actorId: params.buyerId,
        actorRole: "BUYER",
        revisionNumber: 1,
        proposedUsd: params.offerAmountUsd,
        dealStructure: params.dealStructure,
        sharesPercent: params.sharesSoughtPercent,
        timeline: params.proposedTimeline,
        notes: params.messageToSeller,
        statusAfter: "SUBMITTED",
      },
    });

    await tx.negotiationMessage.create({
      data: {
        offerId: created.id,
        senderId: params.buyerId,
        body: params.messageToSeller,
      },
    });

    return created;
  });

  await recordAuditLog({
    actorId: params.buyerId,
    actorRole: "BUYER",
    action: "INDICATIVE_OFFER_SUBMITTED",
    targetType: "Offer",
    targetId: offer.id,
    metadata: {
      listingId: params.listingId,
      offerAmountUsd: params.offerAmountUsd,
      dealStructure: params.dealStructure,
      sharesSoughtPercent: params.sharesSoughtPercent,
    },
    ipAddress: params.ipAddress,
  });

  await dispatchNotification({
    userId: listing.business.ownerId,
    type: "OFFER",
    title: `New non-binding indicative offer on ${listing.business.name}`,
    message: `Offer of $${(params.offerAmountUsd / 1_000_000).toFixed(2)}M (${params.sharesSoughtPercent}% stake) received.`,
    actionUrl: "/dashboard/seller/offers",
    sendEmail: true,
  });

  return offer;
}

export async function respondToIndicativeOffer(params: {
  offerId: string;
  actorId: string;
  isAdmin: boolean;
  newStatus: OfferStatus;
  notes: string;
  counterAmountUsd?: number;
  counterSharesPercent?: number;
  counterTimeline?: string;
  ipAddress?: string | null;
}) {
  const offer = await prisma.offer.findUnique({
    where: { id: params.offerId },
    include: {
      listing: { include: { business: true } },
      revisions: { orderBy: { revisionNumber: "desc" }, take: 1 },
    },
  });

  if (!offer) throw new Error("Offer not found");
  const business = offer.listing.business;

  // Buyer can only withdraw their own non-terminal offer
  if (params.newStatus === "WITHDRAWN") {
    if (offer.buyerId !== params.actorId && !params.isAdmin) {
      throw new Error("Forbidden: only the buyer can withdraw this offer");
    }
    if (offer.status === "REJECTED" || offer.status === "WITHDRAWN") {
      throw new Error("Offer is already closed");
    }
  } else {
    if (business.ownerId !== params.actorId && !params.isAdmin) {
      throw new Error("Forbidden: only the seller can respond to this offer");
    }
    const allowed = VALID_SELLER_TRANSITIONS[offer.status] ?? [];
    if (!allowed.includes(params.newStatus)) {
      throw new Error(`Invalid offer status transition from ${offer.status} to ${params.newStatus}`);
    }
  }

  const nextRevisionNum = (offer.revisions[0]?.revisionNumber ?? 0) + 1;
  const proposedUsd =
    params.newStatus === "COUNTERED" && params.counterAmountUsd
      ? params.counterAmountUsd
      : decimalToNumber(offer.offerAmountUsd);
  const sharesPercent =
    params.newStatus === "COUNTERED" && params.counterSharesPercent
      ? params.counterSharesPercent
      : decimalToNumber(offer.sharesSoughtPercent);
  const timeline =
    params.newStatus === "COUNTERED" && params.counterTimeline
      ? params.counterTimeline
      : offer.proposedTimeline;

  const updated = await prisma.$transaction(async (tx) => {
    const upd = await tx.offer.update({
      where: { id: offer.id },
      data: {
        status: params.newStatus,
        offerAmountUsd: proposedUsd,
        sharesSoughtPercent: sharesPercent,
        proposedTimeline: timeline,
        sellerResponseNotes: params.notes,
        respondedAt: new Date(),
      },
    });

    await tx.offerRevision.create({
      data: {
        offerId: offer.id,
        actorId: params.actorId,
        actorRole: params.newStatus === "WITHDRAWN" ? "BUYER" : params.isAdmin ? "ADMIN" : "SELLER",
        revisionNumber: nextRevisionNum,
        proposedUsd,
        dealStructure: offer.dealStructure,
        sharesPercent,
        timeline,
        notes: params.notes,
        statusAfter: params.newStatus,
      },
    });

    await tx.negotiationMessage.create({
      data: {
        offerId: offer.id,
        senderId: params.actorId,
        body: params.notes,
      },
    });

    return upd;
  });

  await recordAuditLog({
    actorId: params.actorId,
    actorRole: params.newStatus === "WITHDRAWN" ? "BUYER" : params.isAdmin ? "ADMIN" : "SELLER",
    action: `OFFER_STATUS_${params.newStatus}`,
    targetType: "Offer",
    targetId: offer.id,
    metadata: { previousStatus: offer.status, newStatus: params.newStatus, proposedUsd },
    ipAddress: params.ipAddress,
  });

  const recipientId = params.newStatus === "WITHDRAWN" ? business.ownerId : offer.buyerId;
  await dispatchNotification({
    userId: recipientId,
    type: "OFFER",
    title: `Offer update on ${business.name}: ${params.newStatus.replaceAll("_", " ")}`,
    message: params.notes,
    actionUrl: params.newStatus === "WITHDRAWN" ? "/dashboard/seller/offers" : "/dashboard/buyer/offers",
    sendEmail: true,
  });

  return updated;
}
