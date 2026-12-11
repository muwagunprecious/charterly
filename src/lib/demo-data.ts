export type DemoRole = "BUYER" | "SELLER" | "PROFESSIONAL" | "ADMIN";

export interface DemoUser {
  id: string;
  email: string;
  fullName: string;
  role: DemoRole;
  companyName: string;
  status: "ACTIVE" | "SUSPENDED";
  kycStatus: "VERIFIED" | "PENDING_VERIFICATION";
  createdAt: string;
}

export interface DemoCountry {
  id: string;
  code: string;
  name: string;
  region: string;
  currencyCode: string;
  changeOfControlFramework: string;
  typicalApprovalWindowMonths: string;
  regulatorName: string;
  regulatorShortName: string;
  regulatorRules: string;
}

export interface DemoCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface DemoDataRoomDoc {
  id: string;
  category: string;
  title: string;
  isAvailable: boolean;
  fileName: string | null;
  fileSizeKb: number | null;
  version: number;
}

export interface DemoBusiness {
  id: string;
  listingId: string;
  slug: string;
  ownerId: string;
  name: string;
  legalName: string;
  website: string;
  summary: string;
  description: string;
  countryCode: string;
  countryName: string;
  countryRegion: string;
  categorySlug: string;
  categoryName: string;
  regulatorName: string;
  regulatorShortName: string;
  licenceType: string;
  licenceReference: string;
  licenceStatus: string;
  regulatoryStanding: string;
  changeOfControlReq: string;
  yearEstablished: number;
  headquartersCity: string;
  reportingCurrency: string;
  annualRevenueUsd: number;
  netProfitUsd: number;
  annualTxVolumeUsd: number | null;
  activeMerchantsCount: number | null;
  askingPriceMinUsd: number;
  askingPriceMaxUsd: number;
  stakeOfferedPercent: number;
  preferredDealStructure: string;
  impliedMultiple: number | null;
  dataRoomReadinessPct: number;
  verificationStatus: "VERIFIED" | "PENDING_VERIFICATION" | "INFO_REQUESTED" | "REJECTED" | "DRAFT";
  verificationSummary: string;
  verificationTier: "INDEPENDENTLY_VERIFIED" | "ADMIN_REVIEWED" | "SELLER_SUBMITTED";
  listingStatus: "ACTIVE" | "PAUSED" | "SUBMITTED";
  featured: boolean;
  isDemonstrationData: boolean;
  highlights: string[];
  risks: string[];
  financialHistory: Array<{ periodLabel: string; revenueUsd: number; netProfitUsd: number }>;
  dataRoomDocs: DemoDataRoomDoc[];
  publishedAt: string;
}

export interface DemoJob {
  id: string;
  slug: string;
  postedById: string;
  businessSlug: string | null;
  title: string;
  companyName: string;
  functionCategory: string;
  employmentType: "FULL_TIME" | "CONTRACT" | "HYBRID" | "REMOTE" | "ADVISORY";
  locationLabel: string;
  countryName: string;
  salaryDisplay: string;
  description: string;
  requirements: string;
  status: "OPEN" | "CLOSED";
  postedAt: string;
}

export interface DemoNdaRequest {
  id: string;
  listingId: string;
  businessSlug: string;
  businessName: string;
  countryName: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerEntityName: string;
  buyerJurisdiction: string;
  buyerRoleTitle: string;
  fundingOverview: string;
  acquisitionPurpose: string;
  status: "PENDING_SELLER_REVIEW" | "APPROVED_AWAITING_SIGNATURE" | "SIGNED_ACTIVE" | "REJECTED" | "REVOKED";
  sellerNotes?: string;
  signedBy?: string;
  signedAt?: string;
  createdAt: string;
}

export interface DemoOffer {
  id: string;
  listingId: string;
  businessSlug: string;
  businessName: string;
  countryName: string;
  buyerId: string;
  buyerName: string;
  buyerEntityName: string;
  offerAmountUsd: number;
  dealStructure: string;
  sharesSoughtPercent: number;
  proposedTimeline: string;
  fundingSource: string;
  buyerBackground: string;
  messageToSeller: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "CLARIFICATION_REQUESTED" | "COUNTERED" | "ACCEPTED_FOR_DISCUSSION" | "REJECTED" | "WITHDRAWN";
  sellerNotes?: string;
  messages: Array<{ id: string; senderName: string; senderRole: string; body: string; createdAt: string }>;
  createdAt: string;
}

export interface DemoJobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  fullName: string;
  email: string;
  phone?: string;
  coverNote: string;
  cvFileName?: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "SHORTLISTED" | "INTERVIEWING" | "REJECTED";
  createdAt: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: "user-buyer-1",
    email: "buyer@kestrelcapital.africa",
    fullName: "David Kamau",
    role: "BUYER",
    companyName: "Kestrel Pan-African Fintech Fund LP",
    status: "ACTIVE",
    kycStatus: "VERIFIED",
    createdAt: "2026-10-12",
  },
  {
    id: "user-seller-ng",
    email: "seller@paynest.ng",
    fullName: "Tunde Adeyemi",
    role: "SELLER",
    companyName: "PayNest Financial Holdings Plc",
    status: "ACTIVE",
    kycStatus: "VERIFIED",
    createdAt: "2026-10-08",
  },
  {
    id: "user-seller-ke",
    email: "seller@zuripay.ke",
    fullName: "Wanjiku Mwangi",
    role: "SELLER",
    companyName: "Zuri Payments East Africa Ltd",
    status: "ACTIVE",
    kycStatus: "VERIFIED",
    createdAt: "2026-10-05",
  },
  {
    id: "user-pro-1",
    email: "talent@charterlypartners.africa",
    fullName: "Kwame Mensah",
    role: "PROFESSIONAL",
    companyName: "Charterly Partners",
    status: "ACTIVE",
    kycStatus: "VERIFIED",
    createdAt: "2026-10-15",
  },
  {
    id: "user-admin-1",
    email: "admin@charterly.africa",
    fullName: "Amara Okafor",
    role: "ADMIN",
    companyName: "Charterly Infrastructure Ltd",
    status: "ACTIVE",
    kycStatus: "VERIFIED",
    createdAt: "2026-09-01",
  },
];

export const DEMO_COUNTRIES: DemoCountry[] = [
  {
    id: "country-ng",
    code: "NG",
    name: "Nigeria",
    region: "West Africa",
    currencyCode: "NGN",
    changeOfControlFramework: "BOFIA 2020 & CBN Revised Guidelines for Acquisition / Change of Control",
    typicalApprovalWindowMonths: "4–9 months",
    regulatorName: "Central Bank of Nigeria",
    regulatorShortName: "CBN",
    regulatorRules: "Prior written CBN consent required for acquisition of >=5% shareholding or change in effective control.",
  },
  {
    id: "country-ke",
    code: "KE",
    name: "Kenya",
    region: "East Africa",
    currencyCode: "KES",
    changeOfControlFramework: "National Payment System Act & CBK Prudential Guidelines",
    typicalApprovalWindowMonths: "3–6 months",
    regulatorName: "Central Bank of Kenya",
    regulatorShortName: "CBK",
    regulatorRules: "CBK prior approval mandatory for change in control, board composition, or beneficial ownership above 10%.",
  },
  {
    id: "country-gh",
    code: "GH",
    name: "Ghana",
    region: "West Africa",
    currencyCode: "GHS",
    changeOfControlFramework: "Payment Systems and Services Act, 2019 (Act 987)",
    typicalApprovalWindowMonths: "4–7 months",
    regulatorName: "Bank of Ghana",
    regulatorShortName: "BoG",
    regulatorRules: "Bank of Ghana prior written approval required for transfer of significant equity (>=10%) or control.",
  },
  {
    id: "country-ug",
    code: "UG",
    name: "Uganda",
    region: "East Africa",
    currencyCode: "UGX",
    changeOfControlFramework: "Financial Institutions Act & National Payment Systems Act 2020",
    typicalApprovalWindowMonths: "5–9 months",
    regulatorName: "Bank of Uganda",
    regulatorShortName: "BoU",
    regulatorRules: "Prior BoU authorization required for acquisition of >5% voting shares in a licensed financial institution.",
  },
  {
    id: "country-sn",
    code: "SN",
    name: "Senegal",
    region: "West Africa (WAEMU)",
    currencyCode: "XOF",
    changeOfControlFramework: "BCEAO Instruction No. 008/05/2015 on E-Money Issuers",
    typicalApprovalWindowMonths: "4–8 months",
    regulatorName: "Central Bank of West African States (BCEAO)",
    regulatorShortName: "BCEAO",
    regulatorRules: "Prior authorization from BCEAO and Ministry of Finance required for changes in controlling shareholding.",
  },
  {
    id: "country-za",
    code: "ZA",
    name: "South Africa",
    region: "Southern Africa",
    currencyCode: "ZAR",
    changeOfControlFramework: "National Credit Act 34 of 2005 & Financial Sector Regulation Act",
    typicalApprovalWindowMonths: "3–5 months",
    regulatorName: "National Credit Regulator",
    regulatorShortName: "NCR",
    regulatorRules: "Notification and fit-and-proper assessment for new controlling persons and directors under the National Credit Act.",
  },
  {
    id: "country-rw",
    code: "RW",
    name: "Rwanda",
    region: "East Africa",
    currencyCode: "RWF",
    changeOfControlFramework: "BNR Law Governing Payment Systems & Directive on Licensing",
    typicalApprovalWindowMonths: "3–6 months",
    regulatorName: "National Bank of Rwanda",
    regulatorShortName: "BNR",
    regulatorRules: "Prior written approval from National Bank of Rwanda required for change of control >=10%.",
  },
];

export const DEMO_CATEGORIES: DemoCategory[] = [
  { id: "cat-1", slug: "microfinance-bank", name: "Microfinance bank", description: "Deposit-taking or tier-regulated microfinance institutions" },
  { id: "cat-2", slug: "commercial-bank", name: "Commercial bank", description: "Full-service national or regional commercial banking charters" },
  { id: "cat-3", slug: "payment-service-provider", name: "Payment service provider", description: "Card, wallet, and merchant acquiring PSP licences" },
  { id: "cat-4", slug: "payment-gateway", name: "Payment gateway", description: "Online checkout, API aggregation, and merchant settlement gateways" },
  { id: "cat-5", slug: "money-transfer-operator", name: "Money transfer operator", description: "Cross-border remittance and FX settlement operators" },
  { id: "cat-6", slug: "mobile-money-emoney", name: "Mobile money / e-money", description: "Electronic money issuers and agent wallet networks" },
  { id: "cat-7", slug: "digital-lender", name: "Digital lender", description: "Regulated consumer and SME digital credit providers" },
  { id: "cat-8", slug: "switching-processing", name: "Switching & processing", description: "Interbank switching, card processing, and clearing infrastructure" },
];

function buildDocs(flags: boolean[]): DemoDataRoomDoc[] {
  const catalog = [
    { category: "FINANCIAL_STATEMENTS", title: "Audited Financial Statements (FY2023–FY2025)", fileName: "audited-financials-fy25.pdf", size: 1840 },
    { category: "REGULATORY_DOCUMENTS", title: "Regulatory Licence & Standing Confirmation", fileName: "regulatory-licence-standing.pdf", size: 920 },
    { category: "COMPLIANCE_AML_KYC", title: "AML/KYC & Sanctions Compliance Manual", fileName: "aml-kyc-manual.pdf", size: 1210 },
    { category: "TAX_DOCUMENTS", title: "Tax Clearance Certificate", fileName: "tax-clearance-2025.pdf", size: 460 },
    { category: "CUSTOMER_MERCHANT_INFO", title: "Customer & Cohort Retention Dataset", fileName: "merchant-cohort-summary.xlsx", size: 680 },
    { category: "SHAREHOLDER_INFORMATION", title: "Shareholder Register & Cap Table", fileName: "shareholder-register.pdf", size: 390 },
  ];
  return catalog.map((c, idx) => ({
    id: `doc-${idx + 1}`,
    category: c.category,
    title: c.title,
    isAvailable: flags[idx] ?? false,
    fileName: flags[idx] ? c.fileName : null,
    fileSizeKb: flags[idx] ? c.size : null,
    version: 1,
  }));
}

export const DEMO_BUSINESSES: DemoBusiness[] = [
  {
    id: "biz-paynest",
    listingId: "lst-paynest",
    slug: "paynest-microfinance-bank",
    ownerId: "user-seller-ng",
    name: "PayNest Microfinance Bank",
    legalName: "PayNest Microfinance Bank Limited (Demonstration Entity)",
    website: "https://demo-paynest.example.africa",
    summary: "State-licensed Nigerian microfinance bank with profitable SME deposit base, NIBSS connectivity, and 85% data room readiness.",
    description: "DEMONSTRATION DATA: PayNest Microfinance Bank operates a profitable SME and retail banking franchise headquartered in Lagos with direct NIBSS instant payment settlement, NDIC deposit insurance coverage, and seasoned compliance leadership.",
    countryCode: "NG",
    countryName: "Nigeria",
    countryRegion: "West Africa",
    categorySlug: "microfinance-bank",
    categoryName: "Microfinance bank",
    regulatorName: "Central Bank of Nigeria",
    regulatorShortName: "CBN",
    licenceType: "State Microfinance Bank Licence",
    licenceReference: "CBN/OFI/MFB/DEMO-2014-084",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, in good standing (NDIC insured)",
    changeOfControlReq: "Prior CBN approval required under BOFIA 2020",
    yearEstablished: 2014,
    headquartersCity: "Lagos",
    reportingCurrency: "NGN",
    annualRevenueUsd: 2_900_000,
    netProfitUsd: 900_000,
    annualTxVolumeUsd: 185_000_000,
    activeMerchantsCount: 4800,
    askingPriceMinUsd: 6_500_000,
    askingPriceMaxUsd: 8_000_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 8.1,
    dataRoomReadinessPct: 85,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "ADMIN_REVIEWED",
    listingStatus: "ACTIVE",
    featured: true,
    isDemonstrationData: true,
    highlights: [
      "Direct NIBSS and NIP settlement integration",
      "Profitable SME working-capital loan book with <2.4% NPL",
      "Seasoned CCO and internal audit function in place",
    ],
    risks: [
      "CBN recapitalization tier thresholds subject to periodic review",
      "Lagos metro branch concentration represents 68% of deposits",
    ],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 1_950_000, netProfitUsd: 520_000 },
      { periodLabel: "FY2024", revenueUsd: 2_420_000, netProfitUsd: 710_000 },
      { periodLabel: "FY2025", revenueUsd: 2_900_000, netProfitUsd: 900_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, true, false]),
    publishedAt: "2026-11-28",
  },
  {
    id: "biz-zuripay",
    listingId: "lst-zuripay",
    slug: "zuri-pay",
    ownerId: "user-seller-ke",
    name: "Zuri Pay",
    legalName: "Zuri Pay Kenya Limited (Demonstration Entity)",
    website: "https://demo-zuripay.example.africa",
    summary: "Central Bank of Kenya licensed Payment Service Provider processing $310M annual volume across 9,400 active East African merchants.",
    description: "DEMONSTRATION DATA: Zuri Pay is a Nairobi-based PSP holding an active CBK authorization for card and mobile wallet acquiring, enterprise payouts, and automated merchant settlement.",
    countryCode: "KE",
    countryName: "Kenya",
    countryRegion: "East Africa",
    categorySlug: "payment-service-provider",
    categoryName: "Payment service provider",
    regulatorName: "Central Bank of Kenya",
    regulatorShortName: "CBK",
    licenceType: "Payment service provider",
    licenceReference: "CBK/NPS/PSP/DEMO-2018-019",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, in good standing",
    changeOfControlReq: "Regulator approval needed",
    yearEstablished: 2018,
    headquartersCity: "Nairobi",
    reportingCurrency: "KES",
    annualRevenueUsd: 4_200_000,
    netProfitUsd: 700_000,
    annualTxVolumeUsd: 310_000_000,
    activeMerchantsCount: 9400,
    askingPriceMinUsd: 9_000_000,
    askingPriceMaxUsd: 12_000_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 15.0,
    dataRoomReadinessPct: 70,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "INDEPENDENTLY_VERIFIED",
    listingStatus: "ACTIVE",
    featured: true,
    isDemonstrationData: true,
    highlights: [
      "PSP licence with card and wallet acquiring",
      "Direct integrations with two mobile networks",
      "Net revenue retention above 110%",
    ],
    risks: ["Top 3 merchants make up 31% of volume"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 2_600_000, netProfitUsd: 340_000 },
      { periodLabel: "FY2024", revenueUsd: 3_450_000, netProfitUsd: 520_000 },
      { periodLabel: "FY2025", revenueUsd: 4_200_000, netProfitUsd: 700_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, false, false]),
    publishedAt: "2026-12-01",
  },
  {
    id: "biz-savanna",
    listingId: "lst-savanna",
    slug: "savanna-remit",
    ownerId: "user-seller-ke",
    name: "Savanna Remit",
    legalName: "Savanna Remittance Services Ghana Ltd (Demonstration Entity)",
    website: "https://demo-savannaremit.example.africa",
    summary: "Bank of Ghana licensed Money Transfer Operator with UK/EU inbound corridors and 92% due diligence data room readiness.",
    description: "DEMONSTRATION DATA: Savanna Remit operates inbound diaspora remittance corridors into Ghana with automated mobile wallet payout and Tier-1 settlement banking relationships.",
    countryCode: "GH",
    countryName: "Ghana",
    countryRegion: "West Africa",
    categorySlug: "money-transfer-operator",
    categoryName: "Money transfer operator",
    regulatorName: "Bank of Ghana",
    regulatorShortName: "BoG",
    licenceType: "Dedicated Electronic Money / Remittance MTO",
    licenceReference: "BOG/PSD/MTO/DEMO-2012-041",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, in good standing",
    changeOfControlReq: "Bank of Ghana approval under Act 987",
    yearEstablished: 2012,
    headquartersCity: "Accra",
    reportingCurrency: "GHS",
    annualRevenueUsd: 2_800_000,
    netProfitUsd: 600_000,
    annualTxVolumeUsd: 220_000_000,
    activeMerchantsCount: 1250,
    askingPriceMinUsd: 3_500_000,
    askingPriceMaxUsd: 4_500_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 6.7,
    dataRoomReadinessPct: 92,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "ADMIN_REVIEWED",
    listingStatus: "ACTIVE",
    featured: true,
    isDemonstrationData: true,
    highlights: [
      "13-year clean compliance audit track record with Bank of Ghana",
      "Pre-funded liquidity corridors with 3 Tier-1 Ghanaian banks",
      "92% data room completeness for accelerated diligence",
    ],
    risks: ["Inbound remittance spread compression during cedi volatility"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 2_100_000, netProfitUsd: 410_000 },
      { periodLabel: "FY2024", revenueUsd: 2_480_000, netProfitUsd: 510_000 },
      { periodLabel: "FY2025", revenueUsd: 2_800_000, netProfitUsd: 600_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, true, true]),
    publishedAt: "2026-11-22",
  },
  {
    id: "biz-nilecrest",
    listingId: "lst-nilecrest",
    slug: "nile-crest-bank",
    ownerId: "user-seller-ke",
    name: "Nile Crest Bank",
    legalName: "Nile Crest Commercial Bank Uganda Ltd (Demonstration Entity)",
    website: "https://demo-nilecrest.example.africa",
    summary: "Established Tier-1 licensed Ugandan commercial bank with $11.4M annual revenue, corporate treasury desk, and SWIFT/RTGS membership.",
    description: "DEMONSTRATION DATA: Nile Crest Bank holds a full commercial banking licence regulated by the Bank of Uganda, serving mid-market corporates, agribusiness exporters, and retail depositors.",
    countryCode: "UG",
    countryName: "Uganda",
    countryRegion: "East Africa",
    categorySlug: "commercial-bank",
    categoryName: "Commercial bank",
    regulatorName: "Bank of Uganda",
    regulatorShortName: "BoU",
    licenceType: "Tier-1 Commercial Banking Licence",
    licenceReference: "BOU/FI/CB/DEMO-2005-007",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, capital adequacy ratio 18.4%",
    changeOfControlReq: "Bank of Uganda & FIA approval required; FIA shareholding cap rules apply",
    yearEstablished: 2005,
    headquartersCity: "Kampala",
    reportingCurrency: "UGX",
    annualRevenueUsd: 11_400_000,
    netProfitUsd: 2_100_000,
    annualTxVolumeUsd: 680_000_000,
    activeMerchantsCount: 3100,
    askingPriceMinUsd: 38_000_000,
    askingPriceMaxUsd: 45_000_000,
    stakeOfferedPercent: 75,
    preferredDealStructure: "MAJORITY_ACQUISITION",
    impliedMultiple: 19.8,
    dataRoomReadinessPct: 60,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "INDEPENDENTLY_VERIFIED",
    listingStatus: "ACTIVE",
    featured: true,
    isDemonstrationData: true,
    highlights: [
      "Direct SWIFT, RTGS, and treasury bill auction participation",
      "Low-cost CASA deposit mix exceeding 64% of total funding",
      "20-year operating history with clean external audit opinions",
    ],
    risks: [
      "Core banking migration scheduled for Q4 2026",
      "Uganda statutory single-shareholder ownership waivers require BoU board review",
    ],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 9_200_000, netProfitUsd: 1_550_000 },
      { periodLabel: "FY2024", revenueUsd: 10_300_000, netProfitUsd: 1_820_000 },
      { periodLabel: "FY2025", revenueUsd: 11_400_000, netProfitUsd: 2_100_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, false, false, false]),
    publishedAt: "2026-11-18",
  },
  {
    id: "biz-gatelynx",
    listingId: "lst-gatelynx",
    slug: "gatelynx",
    ownerId: "user-seller-ng",
    name: "GateLynx",
    legalName: "GateLynx Payment Solutions Nigeria Ltd (Demonstration Entity)",
    website: "https://demo-gatelynx.example.africa",
    summary: "CBN-licensed Nigerian payment gateway and PSSP enabling bank transfers, USSD, and recurring card billing for SaaS & commerce.",
    description: "DEMONSTRATION DATA: GateLynx holds a CBN Payment Solution Service Provider (PSSP) licence with PCI-DSS Level 1 certification and instant virtual account APIs.",
    countryCode: "NG",
    countryName: "Nigeria",
    countryRegion: "West Africa",
    categorySlug: "payment-gateway",
    categoryName: "Payment gateway",
    regulatorName: "Central Bank of Nigeria",
    regulatorShortName: "CBN",
    licenceType: "Payment Solution Service Provider (PSSP)",
    licenceReference: "CBN/PSMD/PSSP/DEMO-2019-112",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, PCI-DSS Level 1 certified",
    changeOfControlReq: "CBN Payment System Management Dept prior consent required",
    yearEstablished: 2019,
    headquartersCity: "Lagos",
    reportingCurrency: "NGN",
    annualRevenueUsd: 3_100_000,
    netProfitUsd: 500_000,
    annualTxVolumeUsd: 275_000_000,
    activeMerchantsCount: 6800,
    askingPriceMinUsd: 5_000_000,
    askingPriceMaxUsd: 6_500_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 11.5,
    dataRoomReadinessPct: 78,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "ADMIN_REVIEWED",
    listingStatus: "ACTIVE",
    featured: false,
    isDemonstrationData: true,
    highlights: [
      "99.4% pay-by-bank success rate via multi-bank fallback routing",
      "PCI-DSS Level 1 & ISO 27001 compliant infrastructure",
      "6,800 active recurring B2B and e-commerce merchants",
    ],
    risks: ["Dependence on two switching partners for card rail redundancy"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 1_850_000, netProfitUsd: 210_000 },
      { periodLabel: "FY2024", revenueUsd: 2_480_000, netProfitUsd: 360_000 },
      { periodLabel: "FY2025", revenueUsd: 3_100_000, netProfitUsd: 500_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, false, false]),
    publishedAt: "2026-12-03",
  },
  {
    id: "biz-sahel",
    listingId: "lst-sahel",
    slug: "sahel-mobile-money",
    ownerId: "user-seller-ke",
    name: "Sahel Mobile Money",
    legalName: "Sahel Monnaie Électronique SA (Demonstration Entity)",
    website: "https://demo-sahelmomo.example.africa",
    summary: "BCEAO-regulated electronic money issuer in Senegal with 14,000 agent points across Dakar, Thiès, and Saint-Louis.",
    description: "DEMONSTRATION DATA: Sahel Mobile Money operates an electronic money wallet and cash-in/cash-out agent network under BCEAO supervision. Currently undergoing Charterly compliance verification.",
    countryCode: "SN",
    countryName: "Senegal",
    countryRegion: "West Africa (WAEMU)",
    categorySlug: "mobile-money-emoney",
    categoryName: "Mobile money / e-money",
    regulatorName: "Central Bank of West African States (BCEAO)",
    regulatorShortName: "BCEAO",
    licenceType: "Établissement de Monnaie Électronique (EME)",
    licenceReference: "BCEAO/EME/SN/DEMO-2016-031",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Seller reports active standing; verification in progress",
    changeOfControlReq: "BCEAO & Senegal Ministry of Finance prior approval required",
    yearEstablished: 2016,
    headquartersCity: "Dakar",
    reportingCurrency: "XOF",
    annualRevenueUsd: 5_600_000,
    netProfitUsd: 1_100_000,
    annualTxVolumeUsd: 420_000_000,
    activeMerchantsCount: 14200,
    askingPriceMinUsd: 7_000_000,
    askingPriceMaxUsd: 9_000_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 7.3,
    dataRoomReadinessPct: 55,
    verificationStatus: "PENDING_VERIFICATION",
    verificationSummary: "Seller-submitted — pending Charterly compliance review.",
    verificationTier: "SELLER_SUBMITTED",
    listingStatus: "ACTIVE",
    featured: false,
    isDemonstrationData: true,
    highlights: [
      "14,200 active CICO agent and merchant points",
      "Potential WAEMU regional passporting expansion",
      "Strong bill-pay and salary disbursement unit economics",
    ],
    risks: ["Verification pending updated 2025 BCEAO trust-account reconciliation"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 3_900_000, netProfitUsd: 690_000 },
      { periodLabel: "FY2024", revenueUsd: 4_750_000, netProfitUsd: 890_000 },
      { periodLabel: "FY2025", revenueUsd: 5_600_000, netProfitUsd: 1_100_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, false, false, false]),
    publishedAt: "2026-12-05",
  },
  {
    id: "biz-capelending",
    listingId: "lst-capelending",
    slug: "cape-lending-co",
    ownerId: "user-seller-ke",
    name: "Cape Lending Co",
    legalName: "Cape Digital Credit (Pty) Ltd (Demonstration Entity)",
    website: "https://demo-capelending.example.africa",
    summary: "NCR-registered South African digital lender delivering $6.3M revenue and $1.4M net profit via automated DebiCheck collections.",
    description: "DEMONSTRATION DATA: Cape Lending Co is a profitable digital consumer and micro-enterprise lender regulated by South Africa's National Credit Regulator with proprietary credit bureau underwriting.",
    countryCode: "ZA",
    countryName: "South Africa",
    countryRegion: "Southern Africa",
    categorySlug: "digital-lender",
    categoryName: "Digital lender",
    regulatorName: "National Credit Regulator",
    regulatorShortName: "NCR",
    licenceType: "Registered Credit Provider (NCRCP)",
    licenceReference: "NCR/NCRCP/DEMO-2017-8812",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active NCR registration, POPIA compliant",
    changeOfControlReq: "NCR notice and SARB FinSurv clearance for offshore buyer",
    yearEstablished: 2017,
    headquartersCity: "Cape Town",
    reportingCurrency: "ZAR",
    annualRevenueUsd: 6_300_000,
    netProfitUsd: 1_400_000,
    annualTxVolumeUsd: 92_000_000,
    activeMerchantsCount: 820,
    askingPriceMinUsd: 4_000_000,
    askingPriceMaxUsd: 6_000_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 3.6,
    dataRoomReadinessPct: 88,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "ADMIN_REVIEWED",
    listingStatus: "ACTIVE",
    featured: false,
    isDemonstrationData: true,
    highlights: [
      "Automated DebiCheck mandate collection keeping 90+ DPD under 3.8%",
      "22.2% net profit margin with repeatable bureau underwriting",
      "88% data room completeness",
    ],
    risks: ["Interest rate caps regulated under National Credit Act"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 4_600_000, netProfitUsd: 910_000 },
      { periodLabel: "FY2024", revenueUsd: 5_450_000, netProfitUsd: 1_160_000 },
      { periodLabel: "FY2025", revenueUsd: 6_300_000, netProfitUsd: 1_400_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, true, false]),
    publishedAt: "2026-12-04",
  },
  {
    id: "biz-riftswitch",
    listingId: "lst-riftswitch",
    slug: "rift-switch",
    ownerId: "user-seller-ke",
    name: "Rift Switch",
    legalName: "Rift Payment Switching Rwanda Ltd (Demonstration Entity)",
    website: "https://demo-riftswitch.example.africa",
    summary: "BNR-licensed switching and payment processing operator in Kigali connecting banks, SACCOs, and mobile money rails.",
    description: "DEMONSTRATION DATA: Rift Switch operates real-time payment switching, POS terminal routing, and card processing under a National Bank of Rwanda Payment System Operator licence.",
    countryCode: "RW",
    countryName: "Rwanda",
    countryRegion: "East Africa",
    categorySlug: "switching-processing",
    categoryName: "Switching & processing",
    regulatorName: "National Bank of Rwanda",
    regulatorShortName: "BNR",
    licenceType: "Payment System Operator / Switching Licence",
    licenceReference: "BNR/PSO/SW/DEMO-2015-014",
    licenceStatus: "ACTIVE_GOOD_STANDING",
    regulatoryStanding: "Active, BNR ISO 8583 & ISO 20022 compliant",
    changeOfControlReq: "National Bank of Rwanda prior approval required",
    yearEstablished: 2015,
    headquartersCity: "Kigali",
    reportingCurrency: "RWF",
    annualRevenueUsd: 1_900_000,
    netProfitUsd: 400_000,
    annualTxVolumeUsd: 160_000_000,
    activeMerchantsCount: 2700,
    askingPriceMinUsd: 2_200_000,
    askingPriceMaxUsd: 3_000_000,
    stakeOfferedPercent: 100,
    preferredDealStructure: "FULL_SHARE_PURCHASE",
    impliedMultiple: 6.5,
    dataRoomReadinessPct: 80,
    verificationStatus: "VERIFIED",
    verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
    verificationTier: "INDEPENDENTLY_VERIFIED",
    listingStatus: "ACTIVE",
    featured: false,
    isDemonstrationData: true,
    highlights: [
      "Rare independent switching licence in East Africa",
      "Live ISO 20022 interoperability with 9 local banks and SACCOs",
      "Low-overhead Kigali engineering and NOC operations",
    ],
    risks: ["Hardware HSM refresh cycle planned in 2027"],
    financialHistory: [
      { periodLabel: "FY2023", revenueUsd: 1_300_000, netProfitUsd: 230_000 },
      { periodLabel: "FY2024", revenueUsd: 1_620_000, netProfitUsd: 315_000 },
      { periodLabel: "FY2025", revenueUsd: 1_900_000, netProfitUsd: 400_000 },
    ],
    dataRoomDocs: buildDocs([true, true, true, true, false, false]),
    publishedAt: "2026-12-02",
  },
];

export const DEMO_JOBS: DemoJob[] = [
  {
    id: "job-1",
    slug: "chief-compliance-officer-mlro-paynest",
    postedById: "user-seller-ng",
    businessSlug: "paynest-microfinance-bank",
    title: "Chief Compliance Officer and MLRO",
    companyName: "PayNest Microfinance Bank",
    functionCategory: "Compliance",
    employmentType: "FULL_TIME",
    locationLabel: "Lagos, Nigeria",
    countryName: "Nigeria",
    salaryDisplay: "$48k–65k / yr",
    description: "Lead CBN regulatory reporting, AML/CFT transaction monitoring, and change-of-control compliance readiness for a licensed Lagos microfinance bank.",
    requirements: "7+ years in Nigerian banking or OFI compliance; ACAMS or ICA diploma; direct CBN examination experience.",
    status: "OPEN",
    postedAt: "2026-12-06",
  },
  {
    id: "job-2",
    slug: "post-acquisition-integration-lead-zuripay",
    postedById: "user-seller-ke",
    businessSlug: "zuri-pay",
    title: "Post-Acquisition Integration Lead",
    companyName: "Zuri Pay",
    functionCategory: "Operations",
    employmentType: "FULL_TIME",
    locationLabel: "Nairobi, Kenya",
    countryName: "Kenya",
    salaryDisplay: "$60k–80k / yr",
    description: "Coordinate 100-day post-acquisition operational, treasury, and CBK governance integration following strategic M&A.",
    requirements: "Proven fintech M&A integration track record across East Africa; strong merchant acquiring operations fluency.",
    status: "OPEN",
    postedAt: "2026-12-04",
  },
  {
    id: "job-3",
    slug: "acquisition-due-diligence-analyst-charterly",
    postedById: "user-pro-1",
    businessSlug: null,
    title: "Acquisition Due Diligence Analyst",
    companyName: "Charterly Partners",
    functionCategory: "Deal advisory",
    employmentType: "CONTRACT",
    locationLabel: "Remote (Africa)",
    countryName: "Pan-Africa",
    salaryDisplay: "$4k–6k / month",
    description: "Support buy-side financial quality-of-earnings, unit economics, and regulatory data room reviews for licensed fintech acquisitions.",
    requirements: "3–5 years in financial advisory, transaction services, or PE; strong financial modelling in regulated fintech.",
    status: "OPEN",
    postedAt: "2026-12-03",
  },
  {
    id: "job-4",
    slug: "head-of-risk-nile-crest-bank",
    postedById: "user-seller-ke",
    businessSlug: "nile-crest-bank",
    title: "Head of Risk",
    companyName: "Nile Crest Bank",
    functionCategory: "Risk",
    employmentType: "FULL_TIME",
    locationLabel: "Kampala, Uganda",
    countryName: "Uganda",
    salaryDisplay: "$70k–95k / yr",
    description: "Oversee enterprise credit, market, liquidity, and operational risk frameworks under Bank of Uganda prudential standards.",
    requirements: "10+ years senior commercial banking risk leadership in East Africa; Basel II/III capital adequacy expertise.",
    status: "OPEN",
    postedAt: "2026-12-01",
  },
  {
    id: "job-5",
    slug: "regulatory-affairs-manager-savanna-remit",
    postedById: "user-seller-ke",
    businessSlug: "savanna-remit",
    title: "Regulatory Affairs Manager",
    companyName: "Savanna Remit",
    functionCategory: "Compliance",
    employmentType: "HYBRID",
    locationLabel: "Accra, Ghana",
    countryName: "Ghana",
    salaryDisplay: "$40k–55k / yr",
    description: "Manage Bank of Ghana licensing filings, Act 987 corridor approvals, and cross-border remittance partner audits.",
    requirements: "5+ years regulatory affairs or legal compliance in Ghanaian payments or remittance operations.",
    status: "OPEN",
    postedAt: "2026-12-01",
  },
  {
    id: "job-6",
    slug: "payments-product-manager-gatelynx",
    postedById: "user-seller-ng",
    businessSlug: "gatelynx",
    title: "Payments Product Manager",
    companyName: "GateLynx",
    functionCategory: "Product",
    employmentType: "HYBRID",
    locationLabel: "Lagos, Nigeria",
    countryName: "Nigeria",
    salaryDisplay: "$45k–70k / yr",
    description: "Own virtual account settlement, multi-switch card routing, and enterprise merchant checkout APIs.",
    requirements: "4+ years shipping Nigerian payment gateway or bank API products with measurable uptime improvements.",
    status: "OPEN",
    postedAt: "2026-11-24",
  },
  {
    id: "job-7",
    slug: "credit-risk-modeller-cape-lending",
    postedById: "user-seller-ke",
    businessSlug: "cape-lending-co",
    title: "Credit Risk Modeller",
    companyName: "Cape Lending Co",
    functionCategory: "Risk",
    employmentType: "FULL_TIME",
    locationLabel: "Cape Town, South Africa",
    countryName: "South Africa",
    salaryDisplay: "$55k–75k / yr",
    description: "Build PD/LGD scorecards, DebiCheck affordability models, and vintage loss forecasting for NCR-regulated lending.",
    requirements: "Quantitative degree + 4 years South African retail credit risk modelling with Python/SQL.",
    status: "OPEN",
    postedAt: "2026-11-24",
  },
  {
    id: "job-8",
    slug: "fractional-cfo-acquisition-targets-charterly",
    postedById: "user-pro-1",
    businessSlug: null,
    title: "Fractional CFO for Acquisition Targets",
    companyName: "Charterly Partners",
    functionCategory: "Finance",
    employmentType: "REMOTE",
    locationLabel: "Remote (Africa)",
    countryName: "Pan-Africa",
    salaryDisplay: "$5k–8k / month",
    description: "Prepare sell-side financial institutions for institutional M&A diligence, IFRS audit readiness, and data room assembly.",
    requirements: "CA/ACCA/CPA with 8+ years CFO or controller experience in regulated African fintech or microfinance.",
    status: "OPEN",
    postedAt: "2026-11-17",
  },
];

export const INITIAL_NDAS: DemoNdaRequest[] = [
  {
    id: "nda-1",
    listingId: "lst-zuripay",
    businessSlug: "zuri-pay",
    businessName: "Zuri Pay",
    countryName: "Kenya",
    buyerId: "user-buyer-1",
    buyerName: "David Kamau",
    buyerEmail: "buyer@kestrelcapital.africa",
    buyerEntityName: "Kestrel Pan-African Fintech Fund LP",
    buyerJurisdiction: "Kenya / Mauritius",
    buyerRoleTitle: "Managing Partner, M&A",
    fundingOverview: "Committed institutional equity fund ($120M AUM) with East African PSP experience.",
    acquisitionPurpose: "Evaluating 100% strategic acquisition for East African merchant acquiring expansion.",
    status: "PENDING_SELLER_REVIEW",
    createdAt: "2026-12-06",
  },
];

export const INITIAL_OFFERS: DemoOffer[] = [
  {
    id: "offer-1",
    listingId: "lst-paynest",
    businessSlug: "paynest-microfinance-bank",
    businessName: "PayNest Microfinance Bank",
    countryName: "Nigeria",
    buyerId: "user-buyer-1",
    buyerName: "David Kamau",
    buyerEntityName: "Kestrel Pan-African Fintech Fund LP",
    offerAmountUsd: 7_200_000,
    dealStructure: "FULL_SHARE_PURCHASE",
    sharesSoughtPercent: 100,
    proposedTimeline: "120 days subject to CBN change-of-control approval",
    fundingSource: "Committed LP equity fund reserves",
    buyerBackground: "Completed 3 central-bank acquisitions across East & West Africa.",
    messageToSeller: "Non-binding indicative proposal for 100% equity subject to audited FY25 review.",
    status: "SUBMITTED",
    messages: [
      {
        id: "msg-1",
        senderName: "David Kamau",
        senderRole: "BUYER",
        body: "Non-binding indicative proposal for 100% equity subject to audited FY25 review.",
        createdAt: "2026-12-07",
      },
    ],
    createdAt: "2026-12-07",
  },
];
