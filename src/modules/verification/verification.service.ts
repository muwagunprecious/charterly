import type {
  ListingStatus,
  VerificationStatus,
  VerificationTier,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

export interface VerificationChecklist {
  corporateRegistrationChecked: boolean;
  regulatorLicenceCrossChecked: boolean;
  auditedFinancialsReviewed: boolean;
  amlKycPolicyReviewed: boolean;
  changeOfControlRulesAttached: boolean;
  beneficialOwnershipDisclosed: boolean;
}

export function describeVerificationTier(tier: VerificationTier): {
  label: string;
  description: string;
  isIndependentlyVerified: boolean;
} {
  switch (tier) {
    case "INDEPENDENTLY_VERIFIED":
      return {
        label: "Independently verified",
        description:
          "Cross-checked against public regulatory registry and certified corporate filings. Does not guarantee automatic licence transferability.",
        isIndependentlyVerified: true,
      };
    case "ADMIN_REVIEWED":
      return {
        label: "Charterly reviewed",
        description:
          "Seller-submitted corporate, financial, and licence documentation reviewed by Charterly compliance analysts.",
        isIndependentlyVerified: false,
      };
    case "SELLER_SUBMITTED":
    default:
      return {
        label: "Seller-submitted",
        description:
          "Self-reported by the seller. Pending independent regulatory or third-party verification.",
        isIndependentlyVerified: false,
      };
  }
}

export function buildVerificationBadgeSummary(params: {
  verificationStatus: VerificationStatus;
  checklist?: Partial<VerificationChecklist> | null;
  tier?: VerificationTier;
}): string {
  if (params.verificationStatus === "VERIFIED") {
    const checks: string[] = [];
    if (params.checklist?.corporateRegistrationChecked) checks.push("Corporate registration");
    if (params.checklist?.regulatorLicenceCrossChecked) checks.push("Licence standing");
    if (params.checklist?.auditedFinancialsReviewed) checks.push("Financial records");
    if (params.checklist?.amlKycPolicyReviewed) checks.push("AML/KYC framework");
    if (checks.length > 0) {
      return `Checked: ${checks.join(", ")}. Change-of-control approval still required.`;
    }
    return "Documents reviewed by Charterly compliance team. Regulator change-of-control approval required.";
  }
  if (params.verificationStatus === "INFO_REQUESTED") {
    return "Additional regulatory or financial documentation requested by Charterly compliance.";
  }
  if (params.verificationStatus === "REJECTED") {
    return "Submission did not meet Charterly verification standards.";
  }
  if (params.verificationStatus === "DRAFT") {
    return "Draft listing — not yet submitted for verification.";
  }
  return "Seller-submitted — pending Charterly compliance review.";
}

export async function reviewBusinessVerification(params: {
  businessId: string;
  adminId: string;
  decision: "VERIFIED" | "INFO_REQUESTED" | "REJECTED";
  tier: VerificationTier;
  checklist: VerificationChecklist;
  notes: string;
  ipAddress?: string | null;
}) {
  const business = await prisma.business.findUnique({
    where: { id: params.businessId },
    include: { listing: true, licences: true },
  });

  if (!business || !business.listing) {
    throw new Error("Business listing not found");
  }

  const previousStatus = business.listing.verificationStatus;
  const newVerificationStatus: VerificationStatus = params.decision;
  const newListingStatus: ListingStatus =
    params.decision === "VERIFIED"
      ? "ACTIVE"
      : params.decision === "REJECTED"
        ? "PAUSED"
        : business.listing.status;

  const summary = buildVerificationBadgeSummary({
    verificationStatus: newVerificationStatus,
    checklist: params.checklist,
    tier: params.tier,
  });

  const result = await prisma.$transaction(async (tx) => {
    const verificationRecord = await tx.verificationRecord.create({
      data: {
        businessId: business.id,
        adminId: params.adminId,
        previousStatus,
        newStatus: newVerificationStatus,
        verificationTier: params.tier,
        checkedItems: params.checklist as unknown as Record<string, boolean>,
        notes: params.notes,
      },
    });

    const updatedListing = await tx.businessListing.update({
      where: { id: business.listing!.id },
      data: {
        verificationStatus: newVerificationStatus,
        verificationSummary: summary,
        verifiedAt: params.decision === "VERIFIED" ? new Date() : null,
        status: newListingStatus,
        publishedAt:
          params.decision === "VERIFIED" && !business.listing!.publishedAt
            ? new Date()
            : business.listing!.publishedAt,
      },
    });

    if (params.decision === "VERIFIED" && business.licences.length > 0) {
      await tx.licence.updateMany({
        where: { businessId: business.id },
        data: {
          verificationTier: params.tier,
          lastVerifiedDate: new Date(),
        },
      });
    }

    return { verificationRecord, updatedListing };
  });

  await recordAuditLog({
    actorId: params.adminId,
    actorRole: "ADMIN",
    action: `LISTING_VERIFICATION_${params.decision}`,
    targetType: "Business",
    targetId: business.id,
    metadata: {
      previousStatus,
      newVerificationStatus,
      tier: params.tier,
      checklist: params.checklist,
      notes: params.notes,
    },
    ipAddress: params.ipAddress,
  });

  await dispatchNotification({
    userId: business.ownerId,
    type: "VERIFICATION",
    title:
      params.decision === "VERIFIED"
        ? `${business.name} passed compliance review`
        : params.decision === "INFO_REQUESTED"
          ? `Additional documentation requested for ${business.name}`
          : `${business.name} verification declined`,
    message: params.notes,
    actionUrl: `/dashboard/seller/listings/${business.id}/edit`,
    sendEmail: true,
  });

  return result;
}
