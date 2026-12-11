import type { Prisma } from "@prisma/client";
import { prisma, decimalToNumber } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { calculateImpliedEarningsMultiple } from "./financials";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

export interface MarketplaceFilterParams {
  q?: string;
  country?: string;
  category?: string;
  priceBand?: string;
  verifiedOnly?: boolean;
  minYear?: number;
  minRevenueUsd?: number;
  minProfitUsd?: number;
  minReadiness?: number;
  sort?: "featured" | "recent" | "price_asc" | "price_desc" | "revenue_desc" | "profit_desc";
  page?: number;
  pageSize?: number;
}

export interface PublicListingCardDto {
  listingId: string;
  businessId: string;
  slug: string;
  name: string;
  summary: string;
  countryCode: string;
  countryName: string;
  countryRegion: string;
  categorySlug: string;
  categoryName: string;
  regulatorName: string;
  regulatorShortName: string;
  yearEstablished: number;
  verificationStatus: string;
  verificationSummary: string | null;
  status: string;
  featured: boolean;
  annualRevenueUsd: number;
  netProfitUsd: number;
  annualTxVolumeUsd: number | null;
  activeMerchantsCount: number | null;
  askingPriceMinUsd: number;
  askingPriceMaxUsd: number;
  stakeOfferedPercent: number;
  impliedMultiple: number | null;
  dataRoomReadinessPct: number;
  isDemonstrationData: boolean;
  publishedAt: string | null;
}

export async function getMarketplaceStats() {
  const listings = await prisma.businessListing.findMany({
    where: {
      deletedAt: null,
      status: { in: ["ACTIVE", "SUBMITTED", "UNDER_OFFER"] },
      business: { deletedAt: null },
    },
    select: {
      askingPriceMinUsd: true,
      askingPriceMaxUsd: true,
      verificationStatus: true,
      business: {
        select: { countryId: true },
      },
    },
  });

  const liveListingsCount = listings.length;
  const countriesCount = new Set(listings.map((l) => l.business.countryId)).size;
  const combinedAskingMidpointUsd = listings.reduce((sum, l) => {
    const min = decimalToNumber(l.askingPriceMinUsd);
    const max = decimalToNumber(l.askingPriceMaxUsd);
    return sum + (min + max) / 2;
  }, 0);

  const verifiedCount = listings.filter((l) => l.verificationStatus === "VERIFIED").length;

  return {
    liveListingsCount,
    countriesCount,
    combinedAskingMidpointUsd,
    verifiedCount,
  };
}

export async function queryMarketplaceListings(params: MarketplaceFilterParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));

  const andConditions: Prisma.BusinessListingWhereInput[] = [
    { deletedAt: null },
    { status: { in: ["ACTIVE", "SUBMITTED", "UNDER_OFFER"] } },
    { business: { deletedAt: null } },
  ];

  if (params.verifiedOnly) {
    andConditions.push({ verificationStatus: "VERIFIED" });
  }

  if (params.country && params.country !== "ALL") {
    andConditions.push({
      business: { country: { code: params.country } },
    });
  }

  if (params.category && params.category !== "ALL") {
    andConditions.push({
      business: { category: { slug: params.category } },
    });
  }

  if (params.priceBand && params.priceBand !== "ALL") {
    switch (params.priceBand) {
      case "UNDER_1M":
        andConditions.push({ askingPriceMaxUsd: { lte: 1_000_000 } });
        break;
      case "1M_5M":
        andConditions.push({ askingPriceMinUsd: { gte: 1_000_000 }, askingPriceMaxUsd: { lte: 5_000_000 } });
        break;
      case "5M_10M":
        andConditions.push({ askingPriceMinUsd: { gte: 5_000_000 }, askingPriceMaxUsd: { lte: 10_000_000 } });
        break;
      case "10M_25M":
        andConditions.push({ askingPriceMinUsd: { gte: 10_000_000 }, askingPriceMaxUsd: { lte: 25_000_000 } });
        break;
      case "25M_PLUS":
        andConditions.push({ askingPriceMaxUsd: { gt: 25_000_000 } });
        break;
    }
  }

  if (params.minYear) {
    andConditions.push({ business: { yearEstablished: { gte: params.minYear } } });
  }
  if (params.minRevenueUsd) {
    andConditions.push({ annualRevenueUsd: { gte: params.minRevenueUsd } });
  }
  if (params.minProfitUsd) {
    andConditions.push({ netProfitUsd: { gte: params.minProfitUsd } });
  }
  if (params.minReadiness) {
    andConditions.push({ dataRoomReadinessPct: { gte: params.minReadiness } });
  }

  if (params.q && params.q.trim().length > 0) {
    const query = params.q.trim();
    andConditions.push({
      OR: [
        { business: { name: { contains: query, mode: "insensitive" } } },
        { business: { summary: { contains: query, mode: "insensitive" } } },
        { business: { country: { name: { contains: query, mode: "insensitive" } } } },
        { business: { category: { name: { contains: query, mode: "insensitive" } } } },
        {
          business: {
            licences: {
              some: {
                OR: [
                  { licenceType: { contains: query, mode: "insensitive" } },
                  { regulator: { name: { contains: query, mode: "insensitive" } } },
                  { regulator: { shortName: { contains: query, mode: "insensitive" } } },
                ],
              },
            },
          },
        },
      ],
    });
  }

  let orderBy: Prisma.BusinessListingOrderByWithRelationInput[] = [
    { featured: "desc" },
    { verificationStatus: "asc" },
    { createdAt: "desc" },
  ];

  switch (params.sort) {
    case "recent":
      orderBy = [{ publishedAt: "desc" }, { createdAt: "desc" }];
      break;
    case "price_asc":
      orderBy = [{ askingPriceMinUsd: "asc" }];
      break;
    case "price_desc":
      orderBy = [{ askingPriceMaxUsd: "desc" }];
      break;
    case "revenue_desc":
      orderBy = [{ annualRevenueUsd: "desc" }];
      break;
    case "profit_desc":
      orderBy = [{ netProfitUsd: "desc" }];
      break;
    case "featured":
    default:
      orderBy = [{ featured: "desc" }, { createdAt: "desc" }];
      break;
  }

  const where: Prisma.BusinessListingWhereInput = { AND: andConditions };

  const [totalCount, rows] = await Promise.all([
    prisma.businessListing.count({ where }),
    prisma.businessListing.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        business: {
          include: {
            country: true,
            category: true,
            licences: {
              include: { regulator: true },
              take: 1,
            },
          },
        },
      },
    }),
  ]);

  const items: PublicListingCardDto[] = rows.map((row) => {
    const licence = row.business.licences[0];
    const minUsd = decimalToNumber(row.askingPriceMinUsd);
    const maxUsd = decimalToNumber(row.askingPriceMaxUsd);
    const netProfitUsd = decimalToNumber(row.netProfitUsd);
    const computedMultiple =
      row.impliedMultiple !== null
        ? decimalToNumber(row.impliedMultiple)
        : calculateImpliedEarningsMultiple({
            askingPriceMinUsd: minUsd,
            askingPriceMaxUsd: maxUsd,
            netProfitUsd,
          }).multiple;

    return {
      listingId: row.id,
      businessId: row.business.id,
      slug: row.business.slug,
      name: row.business.name,
      summary: row.business.summary,
      countryCode: row.business.country.code,
      countryName: row.business.country.name,
      countryRegion: row.business.country.region,
      categorySlug: row.business.category.slug,
      categoryName: row.business.category.name,
      regulatorName: licence?.regulator.name ?? "Pending Regulator Details",
      regulatorShortName: licence?.regulator.shortName ?? "—",
      yearEstablished: row.business.yearEstablished,
      verificationStatus: row.verificationStatus,
      verificationSummary: row.verificationSummary,
      status: row.status,
      featured: row.featured,
      annualRevenueUsd: decimalToNumber(row.annualRevenueUsd),
      netProfitUsd,
      annualTxVolumeUsd: row.annualTxVolumeUsd ? decimalToNumber(row.annualTxVolumeUsd) : null,
      activeMerchantsCount: row.business.activeMerchantsCount,
      askingPriceMinUsd: minUsd,
      askingPriceMaxUsd: maxUsd,
      stakeOfferedPercent: decimalToNumber(row.stakeOfferedPercent),
      impliedMultiple: computedMultiple,
      dataRoomReadinessPct: row.dataRoomReadinessPct,
      isDemonstrationData: row.business.isDemonstrationData,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    };
  });

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

/**
 * Fetches full business details for `/businesses/[slug]`.
 * Enforces strict confidentiality: licence reference & downloadable confidential documents
 * remain hidden unless viewer is Admin, Seller Owner, or holds a SIGNED_ACTIVE NDA.
 */
export async function getBusinessDetailBySlug(slug: string, viewer?: { id: string; role: string } | null) {
  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      country: true,
      category: true,
      listing: true,
      licences: { include: { regulator: true } },
      financialRecords: { orderBy: { fiscalYear: "asc" } },
      highlights: { orderBy: { sortOrder: "asc" } },
      risks: { orderBy: { sortOrder: "asc" } },
      verifications: { orderBy: { createdAt: "desc" }, take: 3 },
      dataRoom: {
        include: {
          documents: {
            where: { deletedAt: null },
            orderBy: [{ category: "asc" }, { createdAt: "desc" }],
          },
        },
      },
    },
  });

  if (!business || !business.listing || business.deletedAt) {
    return null;
  }

  let hasConfidentialAccess = false;
  let ndaStatus: string | null = null;
  let ndaRequestId: string | null = null;
  let isSaved = false;

  if (viewer) {
    if (viewer.role === "ADMIN" || viewer.id === business.ownerId) {
      hasConfidentialAccess = true;
    } else {
      const [nda, saved] = await Promise.all([
        prisma.ndaRequest.findUnique({
          where: {
            listingId_buyerId: {
              listingId: business.listing.id,
              buyerId: viewer.id,
            },
          },
          select: { id: true, status: true, expiresAt: true, revokedAt: true },
        }),
        prisma.savedBusiness.findUnique({
          where: {
            userId_listingId: {
              userId: viewer.id,
              listingId: business.listing.id,
            },
          },
        }),
      ]);

      isSaved = Boolean(saved);
      if (nda) {
        ndaStatus = nda.status;
        ndaRequestId = nda.id;
        if (
          nda.status === "SIGNED_ACTIVE" &&
          !nda.revokedAt &&
          (!nda.expiresAt || nda.expiresAt > new Date())
        ) {
          hasConfidentialAccess = true;
        }
      }
    }
  }

  const askingMin = decimalToNumber(business.listing.askingPriceMinUsd);
  const askingMax = decimalToNumber(business.listing.askingPriceMaxUsd);
  const netProfit = decimalToNumber(business.listing.netProfitUsd);
  const multipleInfo = calculateImpliedEarningsMultiple({
    askingPriceMinUsd: askingMin,
    askingPriceMaxUsd: askingMax,
    netProfitUsd: netProfit,
  });

  return {
    business: {
      id: business.id,
      slug: business.slug,
      name: business.name,
      legalName: hasConfidentialAccess ? business.legalName : `${business.name} (Legal entity disclosed post-NDA)`,
      website: hasConfidentialAccess ? business.website : null,
      yearEstablished: business.yearEstablished,
      headquartersCity: business.headquartersCity,
      summary: business.summary,
      description: business.description,
      employeesCount: business.employeesCount,
      activeMerchantsCount: business.activeMerchantsCount,
      activeCustomersCount: business.activeCustomersCount,
      reportingCurrency: business.reportingCurrency,
      isDemonstrationData: business.isDemonstrationData,
      country: business.country,
      category: business.category,
    },
    listing: {
      id: business.listing.id,
      status: business.listing.status,
      verificationStatus: business.listing.verificationStatus,
      verificationSummary: business.listing.verificationSummary,
      verifiedAt: business.listing.verifiedAt?.toISOString() ?? null,
      featured: business.listing.featured,
      askingPriceMinUsd: askingMin,
      askingPriceMaxUsd: askingMax,
      stakeOfferedPercent: decimalToNumber(business.listing.stakeOfferedPercent),
      preferredDealStructure: business.listing.preferredDealStructure,
      annualRevenueUsd: decimalToNumber(business.listing.annualRevenueUsd),
      netProfitUsd: netProfit,
      annualTxVolumeUsd: business.listing.annualTxVolumeUsd
        ? decimalToNumber(business.listing.annualTxVolumeUsd)
        : null,
      impliedMultiple: multipleInfo.multiple,
      impliedMultipleLabel: multipleInfo.label,
      dataRoomReadinessPct: business.listing.dataRoomReadinessPct,
    },
    licences: business.licences.map((lic) => ({
      id: lic.id,
      regulatorName: lic.regulator.name,
      regulatorShortName: lic.regulator.shortName,
      regulatorWebsite: lic.regulator.website,
      licenceType: lic.licenceType,
      licenceReference:
        !lic.referenceConfidential || hasConfidentialAccess
          ? lic.licenceReference
          : "Hidden until NDA",
      isReferenceHidden: lic.referenceConfidential && !hasConfidentialAccess,
      status: lic.status,
      regulatoryStanding: lic.regulatoryStanding,
      changeOfControlReq: lic.changeOfControlReq,
      restrictions: lic.restrictions,
      lastVerifiedDate: lic.lastVerifiedDate?.toISOString() ?? null,
      verificationTier: lic.verificationTier,
    })),
    financialRecords: business.financialRecords.map((rec) => ({
      id: rec.id,
      fiscalYear: rec.fiscalYear,
      periodLabel: rec.periodLabel,
      isAudited: rec.isAudited,
      originalCurrency: rec.originalCurrency,
      revenueUsd: decimalToNumber(rec.revenueUsd),
      netProfitUsd: decimalToNumber(rec.netProfitUsd),
      txVolumeUsd: rec.txVolumeUsd ? decimalToNumber(rec.txVolumeUsd) : null,
      operatingMarginPct: rec.operatingMarginPct ? decimalToNumber(rec.operatingMarginPct) : null,
    })),
    highlights: business.highlights,
    risks: business.risks,
    verificationHistory: business.verifications.map((v) => ({
      id: v.id,
      newStatus: v.newStatus,
      verificationTier: v.verificationTier,
      checkedItems: v.checkedItems,
      notes: v.notes,
      createdAt: v.createdAt.toISOString(),
    })),
    dataRoom: business.dataRoom
      ? {
          id: business.dataRoom.id,
          readinessPct: business.dataRoom.readinessPct,
          documents: business.dataRoom.documents.map((doc) => ({
            id: doc.id,
            category: doc.category,
            title: doc.title,
            description: doc.description,
            isAvailable: doc.isAvailable,
            isConfidential: doc.isConfidential,
            fileName: hasConfidentialAccess ? doc.fileName : null,
            fileSizeBytes: hasConfidentialAccess ? doc.fileSizeBytes : null,
            version: doc.version,
            verificationTier: doc.verificationTier,
            hasStoredFile: Boolean(doc.storageKey),
            expiresAt: doc.expiresAt?.toISOString() ?? null,
          })),
        }
      : null,
    viewerAccess: {
      isAuthenticated: Boolean(viewer),
      hasConfidentialAccess,
      ndaStatus,
      ndaRequestId,
      isSaved,
      isOwner: viewer?.id === business.ownerId,
    },
  };
}

export async function createSellerListing(params: {
  ownerId: string;
  input: {
    name: string;
    legalName: string;
    countryId: string;
    website?: string;
    yearEstablished: number;
    headquartersCity?: string;
    summary: string;
    description: string;
    categoryId: string;
    regulatorId: string;
    licenceType: string;
    licenceReference: string;
    licenceIssueDate?: string;
    licenceExpiryDate?: string;
    licenceStatus: "ACTIVE_GOOD_STANDING" | "ACTIVE_WITH_CONDITIONS" | "PROVISIONAL" | "RENEWAL_PENDING" | "SUSPENDED";
    regulatoryStanding: string;
    changeOfControlReq: string;
    restrictions?: string;
    reportingCurrency: string;
    annualRevenueUsd: number;
    netProfitUsd: number;
    annualTxVolumeUsd?: number | null;
    activeMerchantsCount?: number | null;
    askingPriceMinUsd: number;
    askingPriceMaxUsd: number;
    stakeOfferedPercent: number;
    preferredDealStructure: "FULL_SHARE_PURCHASE" | "MAJORITY_ACQUISITION" | "MINORITY_INVESTMENT" | "ASSET_ACQUISITION" | "OTHER_PROPOSED";
    highlights: string[];
    risks: string[];
    submitForReview: boolean;
  };
}) {
  const { input } = params;
  if (input.askingPriceMaxUsd < input.askingPriceMinUsd) {
    throw new Error("Maximum asking price cannot be lower than minimum asking price");
  }

  const baseSlug = slugify(input.name) || `business-${Date.now()}`;
  const existingSlug = await prisma.business.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}` : baseSlug;

  const multiple = calculateImpliedEarningsMultiple({
    askingPriceMinUsd: input.askingPriceMinUsd,
    askingPriceMaxUsd: input.askingPriceMaxUsd,
    netProfitUsd: input.netProfitUsd,
  }).multiple;

  const defaultChecklist = [
    { category: "FINANCIAL_STATEMENTS" as const, title: "Audited Financial Statements" },
    { category: "REGULATORY_DOCUMENTS" as const, title: "Regulatory Licence Certificate" },
    { category: "COMPLIANCE_AML_KYC" as const, title: "AML/KYC & Sanctions Policy" },
    { category: "TAX_DOCUMENTS" as const, title: "Tax Clearance Certificate" },
    { category: "CUSTOMER_MERCHANT_INFO" as const, title: "Customer & Cohort Metrics" },
    { category: "SHAREHOLDER_INFORMATION" as const, title: "Shareholder Register & Cap Table" },
  ];

  const created = await prisma.$transaction(async (tx) => {
    const business = await tx.business.create({
      data: {
        slug,
        ownerId: params.ownerId,
        countryId: input.countryId,
        categoryId: input.categoryId,
        name: input.name,
        legalName: input.legalName,
        website: input.website || null,
        yearEstablished: input.yearEstablished,
        headquartersCity: input.headquartersCity || null,
        summary: input.summary,
        description: input.description,
        activeMerchantsCount: input.activeMerchantsCount ?? null,
        reportingCurrency: input.reportingCurrency,
        isDemonstrationData: false,
      },
    });

    // IMPORTANT: Never auto-verify a submitted listing.
    const listing = await tx.businessListing.create({
      data: {
        businessId: business.id,
        status: input.submitForReview ? "SUBMITTED" : "DRAFT",
        verificationStatus: input.submitForReview ? "PENDING_VERIFICATION" : "DRAFT",
        verificationSummary: input.submitForReview
          ? "Seller-submitted — awaiting Charterly compliance review."
          : "Draft listing — not yet submitted.",
        askingPriceMinUsd: input.askingPriceMinUsd,
        askingPriceMaxUsd: input.askingPriceMaxUsd,
        stakeOfferedPercent: input.stakeOfferedPercent,
        preferredDealStructure: input.preferredDealStructure,
        annualRevenueUsd: input.annualRevenueUsd,
        netProfitUsd: input.netProfitUsd,
        annualTxVolumeUsd: input.annualTxVolumeUsd ?? null,
        impliedMultiple: multiple,
        dataRoomReadinessPct: 0,
      },
    });

    await tx.licence.create({
      data: {
        businessId: business.id,
        regulatorId: input.regulatorId,
        licenceType: input.licenceType,
        licenceReference: input.licenceReference,
        status: input.licenceStatus,
        regulatoryStanding: input.regulatoryStanding,
        changeOfControlReq: input.changeOfControlReq,
        restrictions: input.restrictions || null,
        issueDate: input.licenceIssueDate ? new Date(input.licenceIssueDate) : null,
        expiryDate: input.licenceExpiryDate ? new Date(input.licenceExpiryDate) : null,
        verificationTier: "SELLER_SUBMITTED",
        referenceConfidential: true,
      },
    });

    if (input.highlights.length > 0) {
      await tx.businessHighlight.createMany({
        data: input.highlights.map((title, idx) => ({
          businessId: business.id,
          title,
          sortOrder: idx,
        })),
      });
    }

    if (input.risks.length > 0) {
      await tx.businessRisk.createMany({
        data: input.risks.map((title, idx) => ({
          businessId: business.id,
          title,
          disclosedBy: "SELLER",
          sortOrder: idx,
        })),
      });
    }

    const dataRoom = await tx.dataRoom.create({
      data: {
        businessId: business.id,
        readinessPct: 0,
      },
    });

    await tx.dataRoomDocument.createMany({
      data: defaultChecklist.map((item) => ({
        dataRoomId: dataRoom.id,
        uploadedById: params.ownerId,
        category: item.category,
        title: item.title,
        isAvailable: false,
        isConfidential: true,
        verificationTier: "SELLER_SUBMITTED",
      })),
    });

    return { business, listing, dataRoom };
  });

  await recordAuditLog({
    actorId: params.ownerId,
    actorRole: "SELLER",
    action: input.submitForReview ? "LISTING_SUBMITTED_FOR_VERIFICATION" : "LISTING_DRAFT_CREATED",
    targetType: "Business",
    targetId: created.business.id,
    metadata: { name: input.name, slug: created.business.slug },
  });

  if (input.submitForReview) {
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN", status: "ACTIVE" },
      select: { id: true },
    });
    await Promise.all(
      admins.map((admin) =>
        dispatchNotification({
          userId: admin.id,
          type: "VERIFICATION",
          title: `New business awaiting verification: ${input.name}`,
          message: "A seller submitted a licensed financial business for regulatory document review.",
          actionUrl: "/admin/verifications",
          sendEmail: false,
        })
      )
    );
  }

  return created;
}
