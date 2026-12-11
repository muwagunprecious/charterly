import { prisma } from "@/lib/db";
import { sha256Hex } from "@/lib/crypto";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

export function generateMutualNdaMarkdown(params: {
  businessName: string;
  sellerLegalName: string;
  buyerEntityName: string;
  buyerJurisdiction: string;
  countryName: string;
  regulatorName: string;
  effectiveDateIso: string;
  expiresAtIso: string;
}): string {
  return [
    `# MUTUAL NON-DISCLOSURE AND CONFIDENTIALITY AGREEMENT`,
    ``,
    `**Effective Date:** ${params.effectiveDateIso}`,
    `**Expiration Date:** ${params.expiresAtIso}`,
    ``,
    `## 1. Parties`,
    `This Confidentiality Agreement ("Agreement") is entered into between **${params.sellerLegalName}** (owner of **${params.businessName}**, regulated by **${params.regulatorName}**, ${params.countryName}) ("Disclosing Party") and **${params.buyerEntityName}** (${params.buyerJurisdiction}) ("Receiving Party") via the Charterly Acquisition Infrastructure Platform.`,
    ``,
    `## 2. Purpose & Confidential Information`,
    `Confidential Information includes all non-public regulatory licence references, audited financial statements, AML/KYC frameworks, customer cohort datasets, tax clearances, shareholder registers, and material contracts disclosed inside the Charterly Secure Data Room solely for evaluating a potential acquisition ("Permitted Purpose").`,
    ``,
    `## 3. Regulatory & Change-of-Control Notice`,
    `The Receiving Party acknowledges that Charterly is an acquisition marketplace and not a financial licensing authority. Any acquisition of a regulated financial institution remains strictly subject to statutory change-of-control approval from **${params.regulatorName}** and applicable laws of **${params.countryName}**.`,
    ``,
    `## 4. Non-Disclosure, Access Controls & Audit Logging`,
    `The Receiving Party shall maintain strict confidentiality, restrict access to authorized deal team members, and acknowledges that every data room access and document download is logged by user identity, timestamp, and IP address.`,
    ``,
    `## 5. Term & Revocation`,
    `Obligations of confidentiality remain binding for 24 months from the Effective Date or until written release. The Disclosing Party may revoke data room access at any time.`,
  ].join("\n");
}

export async function createNdaRequest(params: {
  listingId: string;
  buyerId: string;
  buyerEntityName: string;
  buyerJurisdiction: string;
  buyerRoleTitle: string;
  fundingOverview: string;
  acquisitionPurpose: string;
  ipAddress?: string | null;
}) {
  const listing = await prisma.businessListing.findUnique({
    where: { id: params.listingId },
    include: {
      business: {
        include: {
          country: true,
          licences: { include: { regulator: true } },
        },
      },
    },
  });

  if (!listing) {
    throw new Error("Business listing not found");
  }
  if (listing.business.ownerId === params.buyerId) {
    throw new Error("Sellers cannot request an NDA on their own listing");
  }

  const existing = await prisma.ndaRequest.findUnique({
    where: {
      listingId_buyerId: {
        listingId: params.listingId,
        buyerId: params.buyerId,
      },
    },
  });

  if (existing && (existing.status === "PENDING_SELLER_REVIEW" || existing.status === "SIGNED_ACTIVE" || existing.status === "APPROVED_AWAITING_SIGNATURE")) {
    throw new Error("An active or pending NDA request already exists for this listing");
  }

  const ndaRequest = existing
    ? await prisma.ndaRequest.update({
        where: { id: existing.id },
        data: {
          status: "PENDING_SELLER_REVIEW",
          buyerEntityName: params.buyerEntityName,
          buyerJurisdiction: params.buyerJurisdiction,
          buyerRoleTitle: params.buyerRoleTitle,
          fundingOverview: params.fundingOverview,
          acquisitionPurpose: params.acquisitionPurpose,
          rejectedAt: null,
          revokedAt: null,
          revocationReason: null,
        },
      })
    : await prisma.ndaRequest.create({
        data: {
          listingId: params.listingId,
          buyerId: params.buyerId,
          buyerEntityName: params.buyerEntityName,
          buyerJurisdiction: params.buyerJurisdiction,
          buyerRoleTitle: params.buyerRoleTitle,
          fundingOverview: params.fundingOverview,
          acquisitionPurpose: params.acquisitionPurpose,
          status: "PENDING_SELLER_REVIEW",
        },
      });

  await recordAuditLog({
    actorId: params.buyerId,
    actorRole: "BUYER",
    action: "NDA_REQUEST_SUBMITTED",
    targetType: "NdaRequest",
    targetId: ndaRequest.id,
    metadata: {
      listingId: params.listingId,
      businessName: listing.business.name,
      buyerEntityName: params.buyerEntityName,
    },
    ipAddress: params.ipAddress,
  });

  await dispatchNotification({
    userId: listing.business.ownerId,
    type: "NDA",
    title: `New NDA request for ${listing.business.name}`,
    message: `${params.buyerEntityName} (${params.buyerJurisdiction}) requested confidential data room access.`,
    actionUrl: "/dashboard/seller/ndas",
    sendEmail: true,
  });

  return ndaRequest;
}

export async function reviewNdaRequest(params: {
  ndaRequestId: string;
  reviewerId: string;
  isAdmin: boolean;
  decision: "APPROVE" | "REJECT" | "REVOKE";
  notes?: string;
  validityDays?: number;
  ipAddress?: string | null;
}) {
  const nda = await prisma.ndaRequest.findUnique({
    where: { id: params.ndaRequestId },
    include: {
      listing: {
        include: {
          business: {
            include: {
              country: true,
              dataRoom: true,
              licences: { include: { regulator: true } },
            },
          },
        },
      },
    },
  });

  if (!nda) throw new Error("NDA request not found");

  const business = nda.listing.business;
  if (business.ownerId !== params.reviewerId && !params.isAdmin) {
    throw new Error("Forbidden: only the business owner or admin can review this NDA");
  }

  if (params.decision === "APPROVE") {
    const expiresAt = new Date(Date.now() + (params.validityDays ?? 180) * 24 * 60 * 60 * 1000);
    const regulatorName = business.licences[0]?.regulator.name ?? "Relevant Financial Regulator";
    const bodyMarkdown = generateMutualNdaMarkdown({
      businessName: business.name,
      sellerLegalName: business.legalName,
      buyerEntityName: nda.buyerEntityName,
      buyerJurisdiction: nda.buyerJurisdiction,
      countryName: business.country.name,
      regulatorName,
      effectiveDateIso: new Date().toISOString().slice(0, 10),
      expiresAtIso: expiresAt.toISOString().slice(0, 10),
    });
    const documentHash = sha256Hex(bodyMarkdown);

    const updated = await prisma.$transaction(async (tx) => {
      const req = await tx.ndaRequest.update({
        where: { id: nda.id },
        data: {
          status: "APPROVED_AWAITING_SIGNATURE",
          reviewedById: params.reviewerId,
          sellerDecisionNotes: params.notes ?? null,
          approvedAt: new Date(),
          expiresAt,
        },
      });

      const doc = await tx.ndaDocument.create({
        data: {
          ndaRequestId: nda.id,
          documentTitle: `Mutual NDA — ${business.name} & ${nda.buyerEntityName}`,
          bodyMarkdown,
          documentHash,
        },
      });

      return { req, doc };
    });

    await recordAuditLog({
      actorId: params.reviewerId,
      actorRole: params.isAdmin ? "ADMIN" : "SELLER",
      action: "NDA_APPROVED_FOR_SIGNATURE",
      targetType: "NdaRequest",
      targetId: nda.id,
      metadata: { documentHash, expiresAt: expiresAt.toISOString() },
      ipAddress: params.ipAddress,
    });

    await dispatchNotification({
      userId: nda.buyerId,
      type: "NDA",
      title: `NDA approved for signature: ${business.name}`,
      message: `Your NDA request has been approved. Execute the agreement to unlock the secure data room.`,
      actionUrl: "/dashboard/buyer/ndas",
      sendEmail: true,
    });

    return updated;
  }

  if (params.decision === "REJECT") {
    const updated = await prisma.ndaRequest.update({
      where: { id: nda.id },
      data: {
        status: "REJECTED",
        reviewedById: params.reviewerId,
        sellerDecisionNotes: params.notes ?? null,
        rejectedAt: new Date(),
      },
    });

    await recordAuditLog({
      actorId: params.reviewerId,
      actorRole: params.isAdmin ? "ADMIN" : "SELLER",
      action: "NDA_REJECTED",
      targetType: "NdaRequest",
      targetId: nda.id,
      metadata: { notes: params.notes ?? null },
      ipAddress: params.ipAddress,
    });

    await dispatchNotification({
      userId: nda.buyerId,
      type: "NDA",
      title: `NDA request declined: ${business.name}`,
      message: params.notes || "The seller declined confidential access at this time.",
      actionUrl: "/dashboard/buyer/ndas",
      sendEmail: true,
    });

    return { req: updated };
  }

  // REVOKE active NDA & data room access immediately
  const updated = await prisma.$transaction(async (tx) => {
    const req = await tx.ndaRequest.update({
      where: { id: nda.id },
      data: {
        status: "REVOKED",
        revokedAt: new Date(),
        revocationReason: params.notes ?? "Access revoked by seller/administrator",
      },
    });

    if (business.dataRoom) {
      await tx.dataRoomAccess.updateMany({
        where: { dataRoomId: business.dataRoom.id, userId: nda.buyerId },
        data: {
          revokedAt: new Date(),
          revokeReason: params.notes ?? "NDA revoked",
        },
      });
    }

    return req;
  });

  await recordAuditLog({
    actorId: params.reviewerId,
    actorRole: params.isAdmin ? "ADMIN" : "SELLER",
    action: "NDA_REVOKED",
    targetType: "NdaRequest",
    targetId: nda.id,
    metadata: { reason: params.notes ?? null },
    ipAddress: params.ipAddress,
  });

  await dispatchNotification({
    userId: nda.buyerId,
    type: "NDA",
    title: `Data room access revoked: ${business.name}`,
    message: params.notes || "Your confidential NDA access has been revoked.",
    actionUrl: "/dashboard/buyer/ndas",
    sendEmail: true,
  });

  return { req: updated };
}

/**
 * Executes an approved NDA via formal signer attestation & cryptographic hash binding,
 * unlocking DataRoomAccess only after execution is recorded.
 */
export async function executeNdaSignature(params: {
  ndaRequestId: string;
  signerId: string;
  signerFullName: string;
  signerCapacity: string;
  signatureText: string;
  uploadedFileKey?: string | null;
  uploadedFileName?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const nda = await prisma.ndaRequest.findUnique({
    where: { id: params.ndaRequestId },
    include: {
      documents: { orderBy: { createdAt: "desc" }, take: 1 },
      listing: {
        include: {
          business: { include: { dataRoom: true } },
        },
      },
    },
  });

  if (!nda) throw new Error("NDA request not found");
  if (nda.buyerId !== params.signerId) {
    throw new Error("Forbidden: only the requesting buyer can execute this NDA");
  }
  if (nda.status !== "APPROVED_AWAITING_SIGNATURE") {
    throw new Error("NDA must be approved by the seller before signature execution");
  }

  const latestDoc = nda.documents[0];
  if (!latestDoc) {
    throw new Error("No NDA agreement document found to execute");
  }

  if (params.signatureText.trim().length < 2) {
    throw new Error("A full legal signature is required to execute the NDA");
  }

  const business = nda.listing.business;

  const execution = await prisma.$transaction(async (tx) => {
    if (params.uploadedFileKey && params.uploadedFileName) {
      await tx.ndaDocument.update({
        where: { id: latestDoc.id },
        data: {
          uploadedFileKey: params.uploadedFileKey,
          uploadedFileName: params.uploadedFileName,
        },
      });
    }

    const signature = await tx.ndaSignature.create({
      data: {
        ndaRequestId: nda.id,
        ndaDocumentId: latestDoc.id,
        signerId: params.signerId,
        signerFullName: params.signerFullName.trim(),
        signerCapacity: params.signerCapacity.trim(),
        signatureText: params.signatureText.trim(),
        executionMethod: params.uploadedFileKey ? "SIGNED_PDF_AND_ATTESTATION" : "ELECTRONIC_ATTESTATION",
        documentHash: latestDoc.documentHash,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ?? null,
      },
    });

    const updatedNda = await tx.ndaRequest.update({
      where: { id: nda.id },
      data: { status: "SIGNED_ACTIVE" },
    });

    const dataRoom =
      business.dataRoom ??
      (await tx.dataRoom.create({
        data: { businessId: business.id, readinessPct: 0 },
      }));

    await tx.dataRoomAccess.upsert({
      where: {
        dataRoomId_userId: {
          dataRoomId: dataRoom.id,
          userId: nda.buyerId,
        },
      },
      create: {
        dataRoomId: dataRoom.id,
        userId: nda.buyerId,
        ndaRequestId: nda.id,
        grantedById: nda.reviewedById,
        canDownload: true,
        expiresAt: nda.expiresAt,
      },
      update: {
        ndaRequestId: nda.id,
        canDownload: true,
        expiresAt: nda.expiresAt,
        revokedAt: null,
        revokeReason: null,
      },
    });

    return { signature, updatedNda };
  });

  await recordAuditLog({
    actorId: params.signerId,
    actorRole: "BUYER",
    action: "NDA_EXECUTED_SIGNED",
    targetType: "NdaRequest",
    targetId: nda.id,
    metadata: {
      documentId: latestDoc.id,
      documentHash: latestDoc.documentHash,
      signerFullName: params.signerFullName,
      executionMethod: execution.signature.executionMethod,
    },
    ipAddress: params.ipAddress,
  });

  await dispatchNotification({
    userId: business.ownerId,
    type: "DATA_ROOM",
    title: `NDA executed for ${business.name}`,
    message: `${nda.buyerEntityName} signed the NDA and now has restricted data room access.`,
    actionUrl: "/dashboard/seller/ndas",
    sendEmail: true,
  });

  return execution;
}
