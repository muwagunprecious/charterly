import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { getBusinessDetailBySlug, createSellerListing } from "@/modules/businesses/listing.service";
import { createNdaRequest, executeNdaSignature, reviewNdaRequest } from "@/modules/nda/nda.service";
import { authorizeDataRoomAccess } from "@/modules/dataroom/storage.service";
import { respondToIndicativeOffer, submitIndicativeOffer } from "@/modules/offers/offer.service";
import { reviewBusinessVerification } from "@/modules/verification/verification.service";
import { verifyAuditLogChain } from "@/modules/audit/audit.service";
import { hashPassword } from "@/lib/crypto";

describe("Charterly End-to-End Domain & Security Integration (PostgreSQL)", () => {
  let buyerId = "";
  let otherBuyerId = "";
  let sellerId = "";
  let adminId = "";
  let createdBusinessId = "";
  let createdSlug = "";
  let createdListingId = "";
  let createdDataRoomId = "";

  beforeAll(async () => {
    const pass = await hashPassword("TestPass!2026");
    const ts = Date.now();

    const [buyer, otherBuyer, seller, admin, country, category, regulator] = await Promise.all([
      prisma.user.create({
        data: { email: `int-buyer-${ts}@test.africa`, passwordHash: pass, fullName: "Integration Buyer", role: "BUYER" },
      }),
      prisma.user.create({
        data: { email: `int-other-${ts}@test.africa`, passwordHash: pass, fullName: "Other Buyer", role: "BUYER" },
      }),
      prisma.user.create({
        data: { email: `int-seller-${ts}@test.africa`, passwordHash: pass, fullName: "Integration Seller", role: "SELLER" },
      }),
      prisma.user.create({
        data: { email: `int-admin-${ts}@test.africa`, passwordHash: pass, fullName: "Integration Admin", role: "ADMIN" },
      }),
      prisma.country.findFirstOrThrow({ where: { code: "KE" } }),
      prisma.businessCategory.findFirstOrThrow({ where: { slug: "payment-service-provider" } }),
      prisma.regulator.findFirstOrThrow({ where: { shortName: "CBK" } }),
    ]);

    buyerId = buyer.id;
    otherBuyerId = otherBuyer.id;
    sellerId = seller.id;
    adminId = admin.id;

    const created = await createSellerListing({
      ownerId: sellerId,
      input: {
        name: `TestPay Kenya ${ts}`,
        legalName: `TestPay Kenya Limited ${ts}`,
        countryId: country.id,
        yearEstablished: 2020,
        summary: "Integration test licensed Kenyan PSP institution.",
        description: "Detailed integration test description for verifying non-auto-verification, NDA, data room, and offer security.",
        categoryId: category.id,
        regulatorId: regulator.id,
        licenceType: "Payment Service Provider",
        licenceReference: `CBK/PSP/TEST-${ts}`,
        licenceStatus: "ACTIVE_GOOD_STANDING",
        regulatoryStanding: "Active, in good standing",
        changeOfControlReq: "CBK approval required",
        reportingCurrency: "USD",
        annualRevenueUsd: 3_000_000,
        netProfitUsd: 600_000,
        askingPriceMinUsd: 5_000_000,
        askingPriceMaxUsd: 7_000_000,
        stakeOfferedPercent: 100,
        preferredDealStructure: "FULL_SHARE_PURCHASE",
        highlights: ["Direct mobile money rail integration"],
        risks: ["Single corridor concentration"],
        submitForReview: true,
      },
    });

    createdBusinessId = created.business.id;
    createdSlug = created.business.slug;
    createdListingId = created.listing.id;
    createdDataRoomId = created.dataRoom.id;
  });

  afterAll(async () => {
    if (createdBusinessId) {
      await prisma.business.deleteMany({ where: { id: createdBusinessId } });
    }
    await prisma.user.deleteMany({
      where: { id: { in: [buyerId, otherBuyerId, sellerId, adminId].filter(Boolean) } },
    });
    await prisma.$disconnect();
  });

  it("keeps newly submitted listings PENDING_VERIFICATION until admin compliance review", async () => {
    const before = await getBusinessDetailBySlug(createdSlug, { id: buyerId, role: "BUYER" });
    expect(before?.listing.verificationStatus).toBe("PENDING_VERIFICATION");

    await reviewBusinessVerification({
      businessId: createdBusinessId,
      adminId,
      decision: "VERIFIED",
      tier: "ADMIN_REVIEWED",
      checklist: {
        corporateRegistrationChecked: true,
        regulatorLicenceCrossChecked: false,
        auditedFinancialsReviewed: true,
        amlKycPolicyReviewed: true,
        changeOfControlRulesAttached: true,
        beneficialOwnershipDisclosed: true,
      },
      notes: "Verified in integration test",
    });

    const after = await getBusinessDetailBySlug(createdSlug, { id: buyerId, role: "BUYER" });
    expect(after?.listing.verificationStatus).toBe("VERIFIED");
    expect(after?.licences[0]?.licenceReference).toBe("Hidden until NDA");
  });

  it("enforces NDA approval + formal signature before unlocking data room & confidential licence ref, and enforces revocation", async () => {
    // 1. Before NDA: access must be denied
    const preAccess = await authorizeDataRoomAccess({
      dataRoomId: createdDataRoomId,
      userId: buyerId,
      userRole: "BUYER",
    });
    expect(preAccess.authorized).toBe(false);

    // 2. Buyer requests NDA
    const nda = await createNdaRequest({
      listingId: createdListingId,
      buyerId,
      buyerEntityName: "Integration Capital LP",
      buyerJurisdiction: "Kenya",
      buyerRoleTitle: "Director",
      fundingOverview: "Committed institutional equity fund",
      acquisitionPurpose: "Evaluating 100% acquisition",
    });

    // 3. Seller approves for signature (still NOT unlocked until signed!)
    await reviewNdaRequest({
      ndaRequestId: nda.id,
      reviewerId: sellerId,
      isAdmin: false,
      decision: "APPROVE",
    });
    const postApproveAccess = await authorizeDataRoomAccess({
      dataRoomId: createdDataRoomId,
      userId: buyerId,
      userRole: "BUYER",
    });
    expect(postApproveAccess.authorized).toBe(false);

    // 4. Other buyer cannot hijack signature execution
    await expect(
      executeNdaSignature({
        ndaRequestId: nda.id,
        signerId: otherBuyerId,
        signerFullName: "Intruder",
        signerCapacity: "Director",
        signatureText: "Intruder",
      })
    ).rejects.toThrow(/Forbidden/);

    // 5. Authorized buyer signs NDA -> Data room & licence reference unlock
    await executeNdaSignature({
      ndaRequestId: nda.id,
      signerId: buyerId,
      signerFullName: "Integration Buyer",
      signerCapacity: "Managing Partner",
      signatureText: "Integration Buyer",
    });

    const postSignAccess = await authorizeDataRoomAccess({
      dataRoomId: createdDataRoomId,
      userId: buyerId,
      userRole: "BUYER",
    });
    expect(postSignAccess.authorized).toBe(true);

    const detailWithNda = await getBusinessDetailBySlug(createdSlug, { id: buyerId, role: "BUYER" });
    expect(detailWithNda?.licences[0]?.isReferenceHidden).toBe(false);
    expect(detailWithNda?.licences[0]?.licenceReference).toContain("CBK/PSP/TEST-");

    // 6. Seller revokes NDA -> Access immediately revoked
    await reviewNdaRequest({
      ndaRequestId: nda.id,
      reviewerId: sellerId,
      isAdmin: false,
      decision: "REVOKE",
      notes: "Diligence window closed",
    });
    const postRevokeAccess = await authorizeDataRoomAccess({
      dataRoomId: createdDataRoomId,
      userId: buyerId,
      userRole: "BUYER",
    });
    expect(postRevokeAccess.authorized).toBe(false);
  });

  it("enforces indicative offer transitions and cross-account IDOR protection", async () => {
    const offer = await submitIndicativeOffer({
      listingId: createdListingId,
      buyerId,
      offerAmountUsd: 6_000_000,
      dealStructure: "FULL_SHARE_PURCHASE",
      sharesSoughtPercent: 100,
      proposedTimeline: "120 days",
      fundingSource: "Cash reserves",
      buyerBackground: "East African licensed payments group",
      messageToSeller: "Non-binding offer for 100% equity",
    });

    // Unrelated buyer cannot counter or accept
    await expect(
      respondToIndicativeOffer({
        offerId: offer.id,
        actorId: otherBuyerId,
        isAdmin: false,
        newStatus: "ACCEPTED_FOR_DISCUSSION",
        notes: "Hijack attempt",
      })
    ).rejects.toThrow(/Forbidden/);

    // Seller counters offer
    const countered = await respondToIndicativeOffer({
      offerId: offer.id,
      actorId: sellerId,
      isAdmin: false,
      newStatus: "COUNTERED",
      counterAmountUsd: 6_600_000,
      counterSharesPercent: 100,
      notes: "Countering at $6.6M based on FY25 growth",
    });
    expect(countered.status).toBe("COUNTERED");

    // Original buyer withdraws
    const withdrawn = await respondToIndicativeOffer({
      offerId: offer.id,
      actorId: buyerId,
      isAdmin: false,
      newStatus: "WITHDRAWN",
      notes: "Withdrawing proposal",
    });
    expect(withdrawn.status).toBe("WITHDRAWN");

    // Verify tamper-evident audit chain remains intact
    const chain = await verifyAuditLogChain(500);
    expect(chain.intact).toBe(true);
  });
});
