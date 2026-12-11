import { NextResponse } from "next/server";
import type { VerificationTier } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import {
  reviewBusinessVerification,
  type VerificationChecklist,
} from "@/modules/verification/verification.service";
import { recordAuditLog } from "@/modules/audit/audit.service";

export async function GET() {
  const auth = await requireApiAuth(["ADMIN"], "listings:verify");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const businesses = await prisma.business.findMany({
    where: { deletedAt: null },
    include: {
      country: true,
      category: true,
      owner: { select: { id: true, fullName: true, email: true } },
      listing: true,
      licences: { include: { regulator: true } },
      verifications: { orderBy: { createdAt: "desc" }, take: 3 },
      dataRoom: {
        include: {
          documents: { where: { deletedAt: null } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ businesses });
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["ADMIN"], "listings:verify");
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = (await request.json()) as {
      action?: "VERIFY" | "TOGGLE_FEATURED" | "MODERATE_STATUS";
      businessId: string;
      decision?: "VERIFIED" | "INFO_REQUESTED" | "REJECTED";
      tier?: VerificationTier;
      checklist?: VerificationChecklist;
      notes?: string;
      featured?: boolean;
      listingStatus?: "ACTIVE" | "PAUSED" | "ARCHIVED";
    };

    if (!body.businessId) {
      return NextResponse.json({ error: "businessId is required" }, { status: 400 });
    }

    if (body.action === "TOGGLE_FEATURED") {
      const listing = await prisma.businessListing.update({
        where: { businessId: body.businessId },
        data: { featured: Boolean(body.featured) },
      });
      await recordAuditLog({
        actorId: auth.user.id,
        actorRole: "ADMIN",
        action: "ADMIN_LISTING_FEATURED_UPDATED",
        targetType: "BusinessListing",
        targetId: listing.id,
        metadata: { featured: listing.featured },
      });
      return NextResponse.json({ listing });
    }

    if (body.action === "MODERATE_STATUS" && body.listingStatus) {
      const listing = await prisma.businessListing.update({
        where: { businessId: body.businessId },
        data: { status: body.listingStatus },
      });
      await recordAuditLog({
        actorId: auth.user.id,
        actorRole: "ADMIN",
        action: "ADMIN_LISTING_STATUS_MODERATED",
        targetType: "BusinessListing",
        targetId: listing.id,
        metadata: { status: body.listingStatus },
      });
      return NextResponse.json({ listing });
    }

    if (!body.decision || !["VERIFIED", "INFO_REQUESTED", "REJECTED"].includes(body.decision)) {
      return NextResponse.json({ error: "Valid verification decision required" }, { status: 400 });
    }

    const result = await reviewBusinessVerification({
      businessId: body.businessId,
      adminId: auth.user.id,
      decision: body.decision,
      tier: body.tier ?? "ADMIN_REVIEWED",
      checklist: body.checklist ?? {
        corporateRegistrationChecked: true,
        regulatorLicenceCrossChecked: false,
        auditedFinancialsReviewed: true,
        amlKycPolicyReviewed: true,
        changeOfControlRulesAttached: true,
        beneficialOwnershipDisclosed: false,
      },
      notes: body.notes?.trim() || "Compliance review completed.",
      ipAddress: request.headers.get("x-forwarded-for") ?? "local",
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification action failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
