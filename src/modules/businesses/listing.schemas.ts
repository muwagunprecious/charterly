import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  role: z.enum(["BUYER", "SELLER", "PROFESSIONAL"]).default("BUYER"),
  companyName: z.string().trim().min(2).max(150).optional(),
  countryCode: z.string().trim().min(2).max(4).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const businessWizardSchema = z.object({
  // Step 1: Business identity
  name: z.string().trim().min(2, "Business name is required").max(140),
  legalName: z.string().trim().min(2, "Registered company name is required").max(180),
  countryId: z.string().uuid("Select a supported country"),
  website: z.string().trim().url("Enter a valid URL").or(z.literal("")).optional(),
  yearEstablished: z.coerce.number().int().min(1950).max(2026),
  headquartersCity: z.string().trim().max(100).optional(),
  summary: z.string().trim().min(20, "Provide a concise executive summary (20+ chars)").max(320),
  description: z.string().trim().min(40, "Provide a detailed business description (40+ chars)").max(5000),

  // Step 2: Licence information
  categoryId: z.string().uuid("Select a licence category"),
  regulatorId: z.string().uuid("Select a licensing regulator"),
  licenceType: z.string().trim().min(2).max(120),
  licenceReference: z.string().trim().min(3, "Licence reference is required").max(120),
  licenceIssueDate: z.string().optional(),
  licenceExpiryDate: z.string().optional(),
  licenceStatus: z.enum([
    "ACTIVE_GOOD_STANDING",
    "ACTIVE_WITH_CONDITIONS",
    "PROVISIONAL",
    "RENEWAL_PENDING",
    "SUSPENDED",
  ]),
  regulatoryStanding: z.string().trim().min(4).max(250),
  changeOfControlReq: z.string().trim().min(4).max(400),
  restrictions: z.string().trim().max(500).optional(),

  // Step 3: Financial information (USD)
  reportingCurrency: z.string().trim().min(3).max(6).default("USD"),
  annualRevenueUsd: z.coerce.number().nonnegative(),
  netProfitUsd: z.coerce.number(),
  annualTxVolumeUsd: z.coerce.number().nonnegative().optional().nullable(),
  activeMerchantsCount: z.coerce.number().int().nonnegative().optional().nullable(),
  askingPriceMinUsd: z.coerce.number().positive("Minimum asking price must be positive"),
  askingPriceMaxUsd: z.coerce.number().positive("Maximum asking price must be positive"),
  stakeOfferedPercent: z.coerce.number().min(1).max(100).default(100),
  preferredDealStructure: z
    .enum([
      "FULL_SHARE_PURCHASE",
      "MAJORITY_ACQUISITION",
      "MINORITY_INVESTMENT",
      "ASSET_ACQUISITION",
      "OTHER_PROPOSED",
    ])
    .default("FULL_SHARE_PURCHASE"),

  // Step 4: Highlights & disclosed risks
  highlights: z.array(z.string().trim().min(4).max(240)).min(1, "Add at least one highlight").max(8),
  risks: z.array(z.string().trim().min(4).max(240)).max(8).default([]),
  submitForReview: z.boolean().default(true),
});

export const ndaRequestSchema = z.object({
  listingId: z.string().uuid(),
  buyerEntityName: z.string().trim().min(2).max(160),
  buyerJurisdiction: z.string().trim().min(2).max(120),
  buyerRoleTitle: z.string().trim().min(2).max(120),
  fundingOverview: z.string().trim().min(10, "Describe funding readiness").max(800),
  acquisitionPurpose: z.string().trim().min(10, "Describe strategic rationale").max(1000),
});

export const ndaExecuteSchema = z.object({
  signerFullName: z.string().trim().min(2).max(140),
  signerCapacity: z.string().trim().min(2).max(140),
  signatureText: z.string().trim().min(2).max(140),
  acceptedTerms: z.literal(true, {
    error: "You must confirm formal legal execution of this NDA",
  }),
});

export const offerCreateSchema = z.object({
  listingId: z.string().uuid(),
  offerAmountUsd: z.coerce.number().positive("Offer amount must be positive"),
  dealStructure: z.enum([
    "FULL_SHARE_PURCHASE",
    "MAJORITY_ACQUISITION",
    "MINORITY_INVESTMENT",
    "ASSET_ACQUISITION",
    "OTHER_PROPOSED",
  ]),
  sharesSoughtPercent: z.coerce.number().min(1).max(100).default(100),
  proposedTimeline: z.string().trim().min(3).max(160),
  fundingSource: z.string().trim().min(4).max(500),
  buyerBackground: z.string().trim().min(10).max(1200),
  messageToSeller: z.string().trim().min(10).max(2000),
  legalDisclaimerAccepted: z.literal(true, {
    error: "You must acknowledge that indicative offers are non-binding",
  }),
});

export const jobCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  companyName: z.string().trim().min(2).max(150),
  functionCategory: z.string().trim().min(2).max(80),
  employmentType: z.enum(["FULL_TIME", "CONTRACT", "HYBRID", "REMOTE", "ADVISORY"]),
  locationLabel: z.string().trim().min(2).max(120),
  countryName: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  salaryDisplay: z.string().trim().min(3).max(80),
  salaryMinUsd: z.coerce.number().int().nonnegative().optional().nullable(),
  salaryMaxUsd: z.coerce.number().int().nonnegative().optional().nullable(),
  salaryPeriod: z.enum(["YEAR", "MONTH"]).default("YEAR"),
  description: z.string().trim().min(30).max(5000),
  requirements: z.string().trim().min(20).max(4000),
  applicationDeadline: z.string().optional(),
  businessId: z.string().uuid().optional().nullable(),
});

export const jobApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  linkedinUrl: z.string().trim().url().or(z.literal("")).optional(),
  coverNote: z.string().trim().min(20, "Provide a brief cover note").max(3000),
});
