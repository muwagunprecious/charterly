import { PrismaClient, DataRoomCategory, DealStructure, EmploymentType, LicenceStatus, ListingStatus, VerificationStatus, VerificationTier, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function sha256(val: string) {
  return crypto.createHash("sha256").update(val).digest("hex");
}

async function main() {
  console.log("Seeding Charterly PostgreSQL database...");

  // 1. Seed Roles & Permissions
  const permissionsData = [
    { key: "listings:read_public", description: "View public marketplace summaries" },
    { key: "listings:read_confidential", description: "View confidential regulatory references" },
    { key: "listings:create", description: "Create and submit business listings" },
    { key: "listings:verify", description: "Review and verify business submissions" },
    { key: "nda:request", description: "Request NDA and data room access" },
    { key: "nda:review_own", description: "Approve or reject NDA requests on owned businesses" },
    { key: "dataroom:read_authorized", description: "Read authorized data room documents" },
    { key: "dataroom:manage_own", description: "Manage owned data room documents and access" },
    { key: "offers:create", description: "Submit non-binding indicative offers" },
    { key: "offers:review_own", description: "Review and counter indicative offers" },
    { key: "jobs:post_own", description: "Post and manage licensed finance jobs" },
    { key: "jobs:apply", description: "Apply for licensed finance positions" },
    { key: "audit:read", description: "Inspect platform audit logs" },
  ];

  for (const p of permissionsData) {
    await prisma.permission.upsert({
      where: { key: p.key },
      update: { description: p.description },
      create: p,
    });
  }

  const rolesMeta: Array<{ code: UserRole; name: string; description: string }> = [
    { code: "BUYER", name: "Buyer / Acquirer", description: "Institutional or strategic acquirer evaluating licensed entities" },
    { code: "SELLER", name: "Seller / Institution", description: "Licensed financial institution or majority shareholder" },
    { code: "PROFESSIONAL", name: "Professional / Employer", description: "Finance compliance, risk, and M&A advisory employer or candidate" },
    { code: "ADMIN", name: "Platform Administrator", description: "Charterly compliance reviewer and marketplace operator" },
  ];

  for (const r of rolesMeta) {
    await prisma.roleDefinition.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
  }

  // 2. Seed Countries & Regulators
  const countriesSeed = [
    {
      code: "NG",
      name: "Nigeria",
      region: "West Africa",
      currencyCode: "NGN",
      changeOfControlFramework: "BOFIA 2020 & CBN Revised Guidelines for Acquisition / Change of Control",
      typicalApprovalWindowMonths: "4–9 months",
      foreignOwnershipNotes: "Foreign majority ownership permitted subject to CBN fit-and-proper vetting, capital adequacy verification, and NIPC registration.",
      regulator: {
        name: "Central Bank of Nigeria",
        shortName: "CBN",
        website: "https://www.cbn.gov.ng",
        changeOfControlRules: "Prior written CBN consent required for acquisition of >=5% shareholding or change in effective control.",
        statutoryNoticeDays: 90,
      },
    },
    {
      code: "KE",
      name: "Kenya",
      region: "East Africa",
      currencyCode: "KES",
      changeOfControlFramework: "National Payment System Act & CBK Prudential Guidelines",
      typicalApprovalWindowMonths: "3–6 months",
      foreignOwnershipNotes: "No blanket prohibition on foreign ownership for PSPs; CBK vets significant shareholders (>=10%) and directors.",
      regulator: {
        name: "Central Bank of Kenya",
        shortName: "CBK",
        website: "https://www.centralbank.go.ke",
        changeOfControlRules: "CBK prior approval mandatory for change in control, board composition, or beneficial ownership above 10%.",
        statutoryNoticeDays: 60,
      },
    },
    {
      code: "GH",
      name: "Ghana",
      region: "West Africa",
      currencyCode: "GHS",
      changeOfControlFramework: "Payment Systems and Services Act, 2019 (Act 987)",
      typicalApprovalWindowMonths: "4–7 months",
      foreignOwnershipNotes: "Act 987 stipulates minimum Ghanaian equity participation thresholds for certain PSP tiers unless waived or structured appropriately.",
      regulator: {
        name: "Bank of Ghana",
        shortName: "BoG",
        website: "https://www.bog.gov.gh",
        changeOfControlRules: "Bank of Ghana prior written approval required for transfer of significant equity (>=10%) or control.",
        statutoryNoticeDays: 60,
      },
    },
    {
      code: "UG",
      name: "Uganda",
      region: "East Africa",
      currencyCode: "UGX",
      changeOfControlFramework: "Financial Institutions Act & National Payment Systems Act 2020",
      typicalApprovalWindowMonths: "5–9 months",
      foreignOwnershipNotes: "Commercial banks are subject to strict ownership concentration limits (typically 49% cap per single corporate unless institutional exemption).",
      regulator: {
        name: "Bank of Uganda",
        shortName: "BoU",
        website: "https://www.bou.or.ug",
        changeOfControlRules: "Prior BoU authorization required for acquisition of >5% voting shares in a licensed financial institution.",
        statutoryNoticeDays: 90,
      },
    },
    {
      code: "SN",
      name: "Senegal",
      region: "West Africa (WAEMU)",
      currencyCode: "XOF",
      changeOfControlFramework: "BCEAO Instruction No. 008/05/2015 on E-Money Issuers",
      typicalApprovalWindowMonths: "4–8 months",
      foreignOwnershipNotes: "WAEMU regional passporting considerations; BCEAO evaluates technical, AML/CFT, and escrow bank partnerships.",
      regulator: {
        name: "Central Bank of West African States (BCEAO)",
        shortName: "BCEAO",
        website: "https://www.bceao.int",
        changeOfControlRules: "Prior authorization from BCEAO and Ministry of Finance required for changes in controlling shareholding.",
        statutoryNoticeDays: 90,
      },
    },
    {
      code: "ZA",
      name: "South Africa",
      region: "Southern Africa",
      currencyCode: "ZAR",
      changeOfControlFramework: "National Credit Act 34 of 2005 & Financial Sector Regulation Act",
      typicalApprovalWindowMonths: "3–5 months",
      foreignOwnershipNotes: "Exchange control reporting via authorized dealer (SARB FinSurv) for cross-border equity settlements.",
      regulator: {
        name: "National Credit Regulator",
        shortName: "NCR",
        website: "https://www.ncr.org.za",
        changeOfControlRules: "Notification and fit-and-proper assessment for new controlling persons and directors under the National Credit Act.",
        statutoryNoticeDays: 45,
      },
    },
    {
      code: "RW",
      name: "Rwanda",
      region: "East Africa",
      currencyCode: "RWF",
      changeOfControlFramework: "BNR Law Governing Payment Systems & Directive on Licensing",
      typicalApprovalWindowMonths: "3–6 months",
      foreignOwnershipNotes: "Rwanda Development Board (RDB) corporate filings run alongside BNR fit-and-proper vetting.",
      regulator: {
        name: "National Bank of Rwanda",
        shortName: "BNR",
        website: "https://www.bnr.rw",
        changeOfControlRules: "Prior written approval from National Bank of Rwanda required for change of control >=10%.",
        statutoryNoticeDays: 60,
      },
    },
  ];

  const countryMap = new Map<string, { countryId: string; regulatorId: string }>();
  for (const c of countriesSeed) {
    const country = await prisma.country.upsert({
      where: { code: c.code },
      update: {
        name: c.name,
        region: c.region,
        currencyCode: c.currencyCode,
        changeOfControlFramework: c.changeOfControlFramework,
        typicalApprovalWindowMonths: c.typicalApprovalWindowMonths,
        foreignOwnershipNotes: c.foreignOwnershipNotes,
      },
      create: {
        code: c.code,
        name: c.name,
        region: c.region,
        currencyCode: c.currencyCode,
        changeOfControlFramework: c.changeOfControlFramework,
        typicalApprovalWindowMonths: c.typicalApprovalWindowMonths,
        foreignOwnershipNotes: c.foreignOwnershipNotes,
      },
    });

    const regulator = await prisma.regulator.upsert({
      where: {
        countryId_shortName: { countryId: country.id, shortName: c.regulator.shortName },
      },
      update: {
        name: c.regulator.name,
        website: c.regulator.website,
        changeOfControlRules: c.regulator.changeOfControlRules,
        statutoryNoticeDays: c.regulator.statutoryNoticeDays,
      },
      create: {
        countryId: country.id,
        name: c.regulator.name,
        shortName: c.regulator.shortName,
        website: c.regulator.website,
        changeOfControlRules: c.regulator.changeOfControlRules,
        statutoryNoticeDays: c.regulator.statutoryNoticeDays,
      },
    });

    countryMap.set(c.code, { countryId: country.id, regulatorId: regulator.id });
  }

  // 3. Seed Business Licence Categories
  const categoriesSeed = [
    { slug: "microfinance-bank", name: "Microfinance bank", description: "Deposit-taking or tier-regulated microfinance institutions", sortOrder: 1 },
    { slug: "commercial-bank", name: "Commercial bank", description: "Full-service national or regional commercial banking charters", sortOrder: 2 },
    { slug: "payment-service-provider", name: "Payment service provider", description: "Card, wallet, and merchant acquiring PSP licences", sortOrder: 3 },
    { slug: "payment-gateway", name: "Payment gateway", description: "Online checkout, API aggregation, and merchant settlement gateways", sortOrder: 4 },
    { slug: "money-transfer-operator", name: "Money transfer operator", description: "Cross-border remittance and FX settlement operators", sortOrder: 5 },
    { slug: "mobile-money-emoney", name: "Mobile money / e-money", description: "Electronic money issuers and agent wallet networks", sortOrder: 6 },
    { slug: "digital-lender", name: "Digital lender", description: "Regulated consumer and SME digital credit providers", sortOrder: 7 },
    { slug: "switching-processing", name: "Switching & processing", description: "Interbank switching, card processing, and clearing infrastructure", sortOrder: 8 },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesSeed) {
    const record = await prisma.businessCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 4. Seed Demo Users (Admin, Buyer, Sellers, Professional)
  const passwordAdmin = await bcrypt.hash("CharterlyAdmin!2026", 10);
  const passwordBuyer = await bcrypt.hash("CharterlyBuyer!2026", 10);
  const passwordSeller = await bcrypt.hash("CharterlySeller!2026", 10);
  const passwordPro = await bcrypt.hash("CharterlyPro!2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@charterly.africa" },
    update: {},
    create: {
      email: "admin@charterly.africa",
      passwordHash: passwordAdmin,
      fullName: "Amara Okafor",
      role: "ADMIN",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          jobTitle: "Head of Regulatory Compliance",
          companyName: "Charterly Infrastructure Ltd",
          countryCode: "NG",
          city: "Lagos",
        },
      },
    },
  });

  const buyerUser = await prisma.user.upsert({
    where: { email: "buyer@kestrelcapital.africa" },
    update: {},
    create: {
      email: "buyer@kestrelcapital.africa",
      passwordHash: passwordBuyer,
      fullName: "David Kamau",
      role: "BUYER",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          jobTitle: "Managing Partner, M&A",
          companyName: "Kestrel Pan-African Fintech Fund",
          countryCode: "KE",
          city: "Nairobi",
        },
      },
      buyerProfile: {
        create: {
          entityName: "Kestrel Pan-African Fintech Fund LP",
          entityType: "Private Equity / Growth Fund",
          jurisdiction: "Mauritius / Kenya",
          aumOrCapitalRange: "$50M–$150M",
          targetCountries: ["NG", "KE", "GH", "RW"],
          targetLicenceTypes: ["payment-service-provider", "microfinance-bank", "switching-processing"],
          fundingSource: "Committed institutional LP equity (DFIs and sovereign pension capital)",
          regulatoryExperience: "Completed 3 central-bank change-of-control approvals in East & West Africa.",
          kycStatus: "VERIFIED",
          verifiedAt: new Date(),
        },
      },
    },
  });

  const sellerNg = await prisma.user.upsert({
    where: { email: "seller@paynest.ng" },
    update: {},
    create: {
      email: "seller@paynest.ng",
      passwordHash: passwordSeller,
      fullName: "Tunde Adeyemi",
      role: "SELLER",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          jobTitle: "Chief Executive Officer",
          companyName: "PayNest Holdings Ltd",
          countryCode: "NG",
          city: "Lagos",
        },
      },
      sellerProfile: {
        create: {
          companyLegalName: "PayNest Financial Holdings Plc",
          registrationNumber: "RC-1189402",
          jurisdiction: "Nigeria",
          representativeTitle: "Managing Director",
          kybStatus: "VERIFIED",
          verifiedAt: new Date(),
        },
      },
    },
  });

  const sellerRegional = await prisma.user.upsert({
    where: { email: "seller@zuripay.ke" },
    update: {},
    create: {
      email: "seller@zuripay.ke",
      passwordHash: passwordSeller,
      fullName: "Wanjiku Mwangi",
      role: "SELLER",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          jobTitle: "Corporate Development Director",
          companyName: "Zuri & Regional Holdings",
          countryCode: "KE",
          city: "Nairobi",
        },
      },
      sellerProfile: {
        create: {
          companyLegalName: "Zuri Payments East Africa Ltd",
          registrationNumber: "PVT-2018-99412",
          jurisdiction: "Kenya",
          representativeTitle: "Director of Corporate Development",
          kybStatus: "VERIFIED",
          verifiedAt: new Date(),
        },
      },
    },
  });

  const proUser = await prisma.user.upsert({
    where: { email: "talent@charterlypartners.africa" },
    update: {},
    create: {
      email: "talent@charterlypartners.africa",
      passwordHash: passwordPro,
      fullName: "Kwame Mensah",
      role: "PROFESSIONAL",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          jobTitle: "Principal, Financial Services Practice",
          companyName: "Charterly Partners",
          countryCode: "GH",
          city: "Accra",
        },
      },
      professionalProfile: {
        create: {
          companyName: "Charterly Partners",
          companyType: "M&A Advisory & Licensing Practice",
          countryCode: "GH",
          employerStatus: "VERIFIED",
          verifiedAt: new Date(),
          headline: "Pan-African financial M&A integration and regulatory talent network",
        },
      },
    },
  });

  // 5. Seed the 8 Demonstration Businesses (strictly flagged isDemonstrationData: true)
  const businessesSeed = [
    {
      slug: "paynest-microfinance-bank",
      ownerId: sellerNg.id,
      countryCode: "NG",
      categorySlug: "microfinance-bank",
      name: "PayNest Microfinance Bank",
      legalName: "PayNest Microfinance Bank Limited (Demonstration Entity)",
      website: "https://demo-paynest.example.africa",
      yearEstablished: 2014,
      headquartersCity: "Lagos",
      summary: "State-licensed Nigerian microfinance bank with profitable SME deposit base, NIBSS connectivity, and 85% data room readiness.",
      description:
        "DEMONSTRATION DATA: PayNest Microfinance Bank operates a profitable SME and retail banking franchise headquartered in Lagos with direct NIBSS instant payment settlement, NDIC deposit insurance coverage, and seasoned compliance leadership.",
      employeesCount: 74,
      activeMerchantsCount: 4800,
      activeCustomersCount: 62000,
      reportingCurrency: "NGN",
      featured: true,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "ADMIN_REVIEWED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 2_900_000,
      netProfitUsd: 900_000,
      annualTxVolumeUsd: 185_000_000,
      askingPriceMinUsd: 6_500_000,
      askingPriceMaxUsd: 8_000_000,
      stakeOfferedPercent: 100,
      licenceType: "State Microfinance Bank Licence",
      licenceRef: "CBN/OFI/MFB/DEMO-2014-084",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, in good standing (NDIC insured)",
      changeOfControlReq: "Prior CBN approval required under BOFIA 2020",
      highlights: [
        "Direct NIBSS and NIP settlement integration",
        "Profitable SME working-capital loan book with <2.4% NPL",
        "Seasoned CCO and internal audit function in place",
      ],
      risks: [
        "CBN recapitalization tier thresholds subject to periodic review",
        "Lagos metro branch concentration represents 68% of deposits",
      ],
      docsReady: [true, true, true, true, true, true, false],
      history: [
        { year: 2023, rev: 1_950_000, profit: 520_000, vol: 118_000_000 },
        { year: 2024, rev: 2_420_000, profit: 710_000, vol: 149_000_000 },
        { year: 2025, rev: 2_900_000, profit: 900_000, vol: 185_000_000 },
      ],
    },
    {
      slug: "zuri-pay",
      ownerId: sellerRegional.id,
      countryCode: "KE",
      categorySlug: "payment-service-provider",
      name: "Zuri Pay",
      legalName: "Zuri Pay Kenya Limited (Demonstration Entity)",
      website: "https://demo-zuripay.example.africa",
      yearEstablished: 2018,
      headquartersCity: "Nairobi",
      summary: "Central Bank of Kenya licensed Payment Service Provider processing $310M annual volume across 9,400 active East African merchants.",
      description:
        "DEMONSTRATION DATA: Zuri Pay is a Nairobi-based PSP holding an active CBK authorization for card and mobile wallet acquiring, enterprise payouts, and automated merchant settlement.",
      employeesCount: 52,
      activeMerchantsCount: 9400,
      activeCustomersCount: 410000,
      reportingCurrency: "KES",
      featured: true,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "INDEPENDENTLY_VERIFIED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 4_200_000,
      netProfitUsd: 700_000,
      annualTxVolumeUsd: 310_000_000,
      askingPriceMinUsd: 9_000_000,
      askingPriceMaxUsd: 12_000_000,
      stakeOfferedPercent: 100,
      licenceType: "Payment service provider",
      licenceRef: "CBK/NPS/PSP/DEMO-2018-019",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, in good standing",
      changeOfControlReq: "Regulator approval needed",
      highlights: [
        "PSP licence with card and wallet acquiring",
        "Direct integrations with two mobile networks",
        "Net revenue retention above 110%",
      ],
      risks: [
        "Top 3 merchants make up 31% of volume",
      ],
      docsReady: [true, true, true, true, false, false],
      history: [
        { year: 2023, rev: 2_600_000, profit: 340_000, vol: 190_000_000 },
        { year: 2024, rev: 3_450_000, profit: 520_000, vol: 248_000_000 },
        { year: 2025, rev: 4_200_000, profit: 700_000, vol: 310_000_000 },
      ],
    },
    {
      slug: "savanna-remit",
      ownerId: sellerRegional.id,
      countryCode: "GH",
      categorySlug: "money-transfer-operator",
      name: "Savanna Remit",
      legalName: "Savanna Remittance Services Ghana Ltd (Demonstration Entity)",
      website: "https://demo-savannaremit.example.africa",
      yearEstablished: 2012,
      headquartersCity: "Accra",
      summary: "Bank of Ghana licensed Money Transfer Operator with UK/EU inbound corridors and 92% due diligence data room readiness.",
      description:
        "DEMONSTRATION DATA: Savanna Remit operates inbound diaspora remittance corridors into Ghana with automated mobile wallet payout and Tier-1 settlement banking relationships.",
      employeesCount: 38,
      activeMerchantsCount: 1250,
      activeCustomersCount: 145000,
      reportingCurrency: "GHS",
      featured: true,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "ADMIN_REVIEWED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 2_800_000,
      netProfitUsd: 600_000,
      annualTxVolumeUsd: 220_000_000,
      askingPriceMinUsd: 3_500_000,
      askingPriceMaxUsd: 4_500_000,
      stakeOfferedPercent: 100,
      licenceType: "Dedicated Electronic Money / Remittance MTO",
      licenceRef: "BOG/PSD/MTO/DEMO-2012-041",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, in good standing",
      changeOfControlReq: "Bank of Ghana approval under Act 987",
      highlights: [
        "13-year clean compliance audit track record with Bank of Ghana",
        "Pre-funded liquidity corridors with 3 Tier-1 Ghanaian banks",
        "92% data room completeness for accelerated diligence",
      ],
      risks: [
        "Inbound remittance spread compression during cedi volatility",
      ],
      docsReady: [true, true, true, true, true, true],
      history: [
        { year: 2023, rev: 2_100_000, profit: 410_000, vol: 165_000_000 },
        { year: 2024, rev: 2_480_000, profit: 510_000, vol: 194_000_000 },
        { year: 2025, rev: 2_800_000, profit: 600_000, vol: 220_000_000 },
      ],
    },
    {
      slug: "nile-crest-bank",
      ownerId: sellerRegional.id,
      countryCode: "UG",
      categorySlug: "commercial-bank",
      name: "Nile Crest Bank",
      legalName: "Nile Crest Commercial Bank Uganda Ltd (Demonstration Entity)",
      website: "https://demo-nilecrest.example.africa",
      yearEstablished: 2005,
      headquartersCity: "Kampala",
      summary: "Established Tier-1 licensed Ugandan commercial bank with $11.4M annual revenue, corporate treasury desk, and SWIFT/RTGS membership.",
      description:
        "DEMONSTRATION DATA: Nile Crest Bank holds a full commercial banking licence regulated by the Bank of Uganda, serving mid-market corporates, agribusiness exporters, and retail depositors across Kampala and regional hubs.",
      employeesCount: 215,
      activeMerchantsCount: 3100,
      activeCustomersCount: 98000,
      reportingCurrency: "UGX",
      featured: true,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "INDEPENDENTLY_VERIFIED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 11_400_000,
      netProfitUsd: 2_100_000,
      annualTxVolumeUsd: 680_000_000,
      askingPriceMinUsd: 38_000_000,
      askingPriceMaxUsd: 45_000_000,
      stakeOfferedPercent: 75,
      licenceType: "Tier-1 Commercial Banking Licence",
      licenceRef: "BOU/FI/CB/DEMO-2005-007",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, capital adequacy ratio 18.4%",
      changeOfControlReq: "Bank of Uganda & FIA approval required; FIA shareholding cap rules apply",
      highlights: [
        "Direct SWIFT, RTGS, and treasury bill auction participation",
        "Low-cost CASA deposit mix exceeding 64% of total funding",
        "20-year operating history with clean external audit opinions",
      ],
      risks: [
        "Core banking migration scheduled for Q4 2026",
        "Uganda statutory single-shareholder ownership waivers require BoU board review",
      ],
      docsReady: [true, true, true, false, false],
      history: [
        { year: 2023, rev: 9_200_000, profit: 1_550_000, vol: 510_000_000 },
        { year: 2024, rev: 10_300_000, profit: 1_820_000, vol: 605_000_000 },
        { year: 2025, rev: 11_400_000, profit: 2_100_000, vol: 680_000_000 },
      ],
    },
    {
      slug: "gatelynx",
      ownerId: sellerNg.id,
      countryCode: "NG",
      categorySlug: "payment-gateway",
      name: "GateLynx",
      legalName: "GateLynx Payment Solutions Nigeria Ltd (Demonstration Entity)",
      website: "https://demo-gatelynx.example.africa",
      yearEstablished: 2019,
      headquartersCity: "Lagos",
      summary: "CBN-licensed Nigerian payment gateway and PSSP enabling bank transfers, USSD, and recurring card billing for SaaS & commerce.",
      description:
        "DEMONSTRATION DATA: GateLynx holds a CBN Payment Solution Service Provider (PSSP) licence with PCI-DSS Level 1 certification and instant virtual account APIs.",
      employeesCount: 44,
      activeMerchantsCount: 6800,
      activeCustomersCount: 520000,
      reportingCurrency: "NGN",
      featured: false,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "ADMIN_REVIEWED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 3_100_000,
      netProfitUsd: 500_000,
      annualTxVolumeUsd: 275_000_000,
      askingPriceMinUsd: 5_000_000,
      askingPriceMaxUsd: 6_500_000,
      stakeOfferedPercent: 100,
      licenceType: "Payment Solution Service Provider (PSSP)",
      licenceRef: "CBN/PSMD/PSSP/DEMO-2019-112",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, PCI-DSS Level 1 certified",
      changeOfControlReq: "CBN Payment System Management Dept prior consent required",
      highlights: [
        "99.4% pay-by-bank success rate via multi-bank fallback routing",
        "PCI-DSS Level 1 & ISO 27001 compliant infrastructure",
        "6,800 active recurring B2B and e-commerce merchants",
      ],
      risks: [
        "Dependence on two switching partners for card rail redundancy",
      ],
      docsReady: [true, true, true, true, false],
      history: [
        { year: 2023, rev: 1_850_000, profit: 210_000, vol: 145_000_000 },
        { year: 2024, rev: 2_480_000, profit: 360_000, vol: 210_000_000 },
        { year: 2025, rev: 3_100_000, profit: 500_000, vol: 275_000_000 },
      ],
    },
    {
      slug: "sahel-mobile-money",
      ownerId: sellerRegional.id,
      countryCode: "SN",
      categorySlug: "mobile-money-emoney",
      name: "Sahel Mobile Money",
      legalName: "Sahel Monnaie Électronique SA (Demonstration Entity)",
      website: "https://demo-sahelmomo.example.africa",
      yearEstablished: 2016,
      headquartersCity: "Dakar",
      summary: "BCEAO-regulated electronic money issuer in Senegal with 14,000 agent points across Dakar, Thiès, and Saint-Louis.",
      description:
        "DEMONSTRATION DATA: Sahel Mobile Money operates an electronic money wallet and cash-in/cash-out agent network under BCEAO supervision. Currently undergoing Charterly compliance verification.",
      employeesCount: 89,
      activeMerchantsCount: 14200,
      activeCustomersCount: 680000,
      reportingCurrency: "XOF",
      featured: false,
      verificationStatus: "PENDING_VERIFICATION" as VerificationStatus,
      verificationTier: "SELLER_SUBMITTED" as VerificationTier,
      verificationSummary: "Seller-submitted — pending Charterly compliance review.",
      annualRevenueUsd: 5_600_000,
      netProfitUsd: 1_100_000,
      annualTxVolumeUsd: 420_000_000,
      askingPriceMinUsd: 7_000_000,
      askingPriceMaxUsd: 9_000_000,
      stakeOfferedPercent: 100,
      licenceType: "Établissement de Monnaie Électronique (EME)",
      licenceRef: "BCEAO/EME/SN/DEMO-2016-031",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Seller reports active standing; verification in progress",
      changeOfControlReq: "BCEAO & Senegal Ministry of Finance prior approval required",
      highlights: [
        "14,200 active CICO agent and merchant points",
        "Potential WAEMU regional passporting expansion",
        "Strong bill-pay and salary disbursement unit economics",
      ],
      risks: [
        "Verification pending updated 2025 BCEAO trust-account reconciliation",
      ],
      docsReady: [true, true, true, false, false],
      history: [
        { year: 2023, rev: 3_900_000, profit: 690_000, vol: 295_000_000 },
        { year: 2024, rev: 4_750_000, profit: 890_000, vol: 360_000_000 },
        { year: 2025, rev: 5_600_000, profit: 1_100_000, vol: 420_000_000 },
      ],
    },
    {
      slug: "cape-lending-co",
      ownerId: sellerRegional.id,
      countryCode: "ZA",
      categorySlug: "digital-lender",
      name: "Cape Lending Co",
      legalName: "Cape Digital Credit (Pty) Ltd (Demonstration Entity)",
      website: "https://demo-capelending.example.africa",
      yearEstablished: 2017,
      headquartersCity: "Cape Town",
      summary: "NCR-registered South African digital lender delivering $6.3M revenue and $1.4M net profit via automated DebiCheck collections.",
      description:
        "DEMONSTRATION DATA: Cape Lending Co is a profitable digital consumer and micro-enterprise lender regulated by South Africa's National Credit Regulator with proprietary credit bureau underwriting.",
      employeesCount: 41,
      activeMerchantsCount: 820,
      activeCustomersCount: 54000,
      reportingCurrency: "ZAR",
      featured: false,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "ADMIN_REVIEWED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 6_300_000,
      netProfitUsd: 1_400_000,
      annualTxVolumeUsd: 92_000_000,
      askingPriceMinUsd: 4_000_000,
      askingPriceMaxUsd: 6_000_000,
      stakeOfferedPercent: 100,
      licenceType: "Registered Credit Provider (NCRCP)",
      licenceRef: "NCR/NCRCP/DEMO-2017-8812",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active NCR registration, POPIA compliant",
      changeOfControlReq: "NCR notice and SARB FinSurv clearance for offshore buyer",
      highlights: [
        "Automated DebiCheck mandate collection keeping 90+ DPD under 3.8%",
        "22.2% net profit margin with repeatable bureau underwriting",
        "88% data room completeness",
      ],
      risks: [
        "Interest rate caps regulated under National Credit Act",
      ],
      docsReady: [true, true, true, true, true, false],
      history: [
        { year: 2023, rev: 4_600_000, profit: 910_000, vol: 66_000_000 },
        { year: 2024, rev: 5_450_000, profit: 1_160_000, vol: 79_000_000 },
        { year: 2025, rev: 6_300_000, profit: 1_400_000, vol: 92_000_000 },
      ],
    },
    {
      slug: "rift-switch",
      ownerId: sellerRegional.id,
      countryCode: "RW",
      categorySlug: "switching-processing",
      name: "Rift Switch",
      legalName: "Rift Payment Switching Rwanda Ltd (Demonstration Entity)",
      website: "https://demo-riftswitch.example.africa",
      yearEstablished: 2015,
      headquartersCity: "Kigali",
      summary: "BNR-licensed switching and payment processing operator in Kigali connecting banks, SACCOs, and mobile money rails.",
      description:
        "DEMONSTRATION DATA: Rift Switch operates real-time payment switching, POS terminal routing, and card processing under a National Bank of Rwanda Payment System Operator licence.",
      employeesCount: 29,
      activeMerchantsCount: 2700,
      activeCustomersCount: 190000,
      reportingCurrency: "RWF",
      featured: false,
      verificationStatus: "VERIFIED" as VerificationStatus,
      verificationTier: "INDEPENDENTLY_VERIFIED" as VerificationTier,
      verificationSummary: "Checked: Corporate registration, Licence standing, Financial records, AML/KYC framework. Change-of-control approval still required.",
      annualRevenueUsd: 1_900_000,
      netProfitUsd: 400_000,
      annualTxVolumeUsd: 160_000_000,
      askingPriceMinUsd: 2_200_000,
      askingPriceMaxUsd: 3_000_000,
      stakeOfferedPercent: 100,
      licenceType: "Payment System Operator / Switching Licence",
      licenceRef: "BNR/PSO/SW/DEMO-2015-014",
      licenceStatus: "ACTIVE_GOOD_STANDING" as LicenceStatus,
      regulatoryStanding: "Active, BNR ISO 8583 & ISO 20022 compliant",
      changeOfControlReq: "National Bank of Rwanda prior approval required",
      highlights: [
        "Rare independent switching licence in East Africa",
        "Live ISO 20022 interoperability with 9 local banks and SACCOs",
        "Low-overhead Kigali engineering and NOC operations",
      ],
      risks: [
        "Hardware HSM refresh cycle planned in 2027",
      ],
      docsReady: [true, true, true, true, false],
      history: [
        { year: 2023, rev: 1_300_000, profit: 230_000, vol: 104_000_000 },
        { year: 2024, rev: 1_620_000, profit: 315_000, vol: 132_000_000 },
        { year: 2025, rev: 1_900_000, profit: 400_000, vol: 160_000_000 },
      ],
    },
  ];

  const docCatalog: Array<{ category: DataRoomCategory; title: string }> = [
    { category: "FINANCIAL_STATEMENTS", title: "Audited Financial Statements (FY2023–FY2025)" },
    { category: "REGULATORY_DOCUMENTS", title: "Regulatory Licence & Standing Confirmation" },
    { category: "COMPLIANCE_AML_KYC", title: "AML/KYC & Sanctions Compliance Manual" },
    { category: "TAX_DOCUMENTS", title: "Tax Clearance Certificate" },
    { category: "CUSTOMER_MERCHANT_INFO", title: "Customer & Cohort Retention Dataset" },
    { category: "SHAREHOLDER_INFORMATION", title: "Shareholder Register & Cap Table" },
  ];

  const seededBusinesses = new Map<string, { businessId: string; listingId: string; dataRoomId: string }>();

  for (const item of businessesSeed) {
    const cInfo = countryMap.get(item.countryCode)!;
    const catId = categoryMap.get(item.categorySlug)!;
    const midpoint = (item.askingPriceMinUsd + item.askingPriceMaxUsd) / 2;
    const impliedMultiple = Number((midpoint / item.netProfitUsd).toFixed(1));
    const readinessPct = Math.round(
      (item.docsReady.filter(Boolean).length / Math.min(item.docsReady.length, docCatalog.length)) * 100
    );

    const existing = await prisma.business.findUnique({
      where: { slug: item.slug },
      include: { listing: true, dataRoom: true },
    });

    if (existing && existing.listing && existing.dataRoom) {
      seededBusinesses.set(item.slug, {
        businessId: existing.id,
        listingId: existing.listing.id,
        dataRoomId: existing.dataRoom.id,
      });
      continue;
    }

    const business = await prisma.business.create({
      data: {
        slug: item.slug,
        ownerId: item.ownerId,
        countryId: cInfo.countryId,
        categoryId: catId,
        name: item.name,
        legalName: item.legalName,
        website: item.website,
        yearEstablished: item.yearEstablished,
        headquartersCity: item.headquartersCity,
        summary: item.summary,
        description: item.description,
        employeesCount: item.employeesCount,
        activeMerchantsCount: item.activeMerchantsCount,
        activeCustomersCount: item.activeCustomersCount,
        reportingCurrency: item.reportingCurrency,
        isDemonstrationData: true,
      },
    });

    const listing = await prisma.businessListing.create({
      data: {
        businessId: business.id,
        status: "ACTIVE" as ListingStatus,
        verificationStatus: item.verificationStatus,
        verificationSummary: item.verificationSummary,
        verifiedAt: item.verificationStatus === "VERIFIED" ? new Date() : null,
        featured: item.featured,
        askingCurrency: "USD",
        askingPriceMinUsd: item.askingPriceMinUsd,
        askingPriceMaxUsd: item.askingPriceMaxUsd,
        stakeOfferedPercent: item.stakeOfferedPercent,
        preferredDealStructure:
          item.stakeOfferedPercent === 100
            ? ("FULL_SHARE_PURCHASE" as DealStructure)
            : ("MAJORITY_ACQUISITION" as DealStructure),
        annualRevenueUsd: item.annualRevenueUsd,
        netProfitUsd: item.netProfitUsd,
        annualTxVolumeUsd: item.annualTxVolumeUsd,
        impliedMultiple,
        dataRoomReadinessPct:
          item.slug === "paynest-microfinance-bank"
            ? 85
            : item.slug === "zuri-pay"
              ? 70
              : item.slug === "savanna-remit"
                ? 92
                : item.slug === "nile-crest-bank"
                  ? 60
                  : item.slug === "gatelynx"
                    ? 78
                    : item.slug === "sahel-mobile-money"
                      ? 55
                      : item.slug === "cape-lending-co"
                        ? 88
                        : item.slug === "rift-switch"
                          ? 80
                          : readinessPct,
        publishedAt: new Date(),
      },
    });

    await prisma.licence.create({
      data: {
        businessId: business.id,
        regulatorId: cInfo.regulatorId,
        licenceType: item.licenceType,
        licenceReference: item.licenceRef,
        status: item.licenceStatus,
        regulatoryStanding: item.regulatoryStanding,
        changeOfControlReq: item.changeOfControlReq,
        lastVerifiedDate: item.verificationStatus === "VERIFIED" ? new Date() : null,
        verificationTier: item.verificationTier,
        referenceConfidential: true,
      },
    });

    await prisma.financialRecord.createMany({
      data: item.history.map((h) => ({
        businessId: business.id,
        fiscalYear: h.year,
        periodLabel: `FY${h.year}`,
        isAudited: true,
        originalCurrency: "USD",
        revenueOriginal: h.rev,
        netProfitOriginal: h.profit,
        txVolumeOriginal: h.vol,
        fxRateToUsd: 1,
        revenueUsd: h.rev,
        netProfitUsd: h.profit,
        txVolumeUsd: h.vol,
        operatingMarginPct: Number(((h.profit / h.rev) * 100).toFixed(2)),
      })),
    });

    await prisma.businessHighlight.createMany({
      data: item.highlights.map((title, idx) => ({
        businessId: business.id,
        title,
        sortOrder: idx,
      })),
    });

    await prisma.businessRisk.createMany({
      data: item.risks.map((title, idx) => ({
        businessId: business.id,
        title,
        disclosedBy: "SELLER",
        sortOrder: idx,
      })),
    });

    const dataRoom = await prisma.dataRoom.create({
      data: {
        businessId: business.id,
        readinessPct: listing.dataRoomReadinessPct,
        accessPolicyNotes: "NDA execution required prior to document inspection.",
      },
    });

    await prisma.dataRoomDocument.createMany({
      data: docCatalog.map((doc, idx) => ({
        dataRoomId: dataRoom.id,
        uploadedById: item.ownerId,
        category: doc.category,
        title: doc.title,
        isAvailable: item.docsReady[idx] ?? false,
        isConfidential: true,
        verificationTier: item.verificationTier,
      })),
    });

    if (item.verificationStatus === "VERIFIED") {
      await prisma.verificationRecord.create({
        data: {
          businessId: business.id,
          adminId: adminUser.id,
          previousStatus: "PENDING_VERIFICATION",
          newStatus: "VERIFIED",
          verificationTier: item.verificationTier,
          checkedItems: {
            corporateRegistrationChecked: true,
            regulatorLicenceCrossChecked: true,
            auditedFinancialsReviewed: true,
            amlKycPolicyReviewed: true,
          },
          notes: "Seeded demonstration verification record. Does not represent an active regulatory endorsement.",
        },
      });
    }

    seededBusinesses.set(item.slug, {
      businessId: business.id,
      listingId: listing.id,
      dataRoomId: dataRoom.id,
    });
  }

  // 6. Seed 8 Licensed Finance Jobs
  const jobsSeed = [
    {
      slug: "chief-compliance-officer-mlro-paynest",
      postedById: sellerNg.id,
      businessSlug: "paynest-microfinance-bank",
      title: "Chief Compliance Officer and MLRO",
      companyName: "PayNest Microfinance Bank",
      functionCategory: "Compliance",
      employmentType: "FULL_TIME" as EmploymentType,
      locationLabel: "Lagos, Nigeria",
      countryName: "Nigeria",
      city: "Lagos",
      salaryMinUsd: 48000,
      salaryMaxUsd: 65000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$48k–65k / yr",
      daysAgo: 2,
      description: "Lead CBN regulatory reporting, AML/CFT transaction monitoring, and change-of-control compliance readiness for a licensed Lagos microfinance bank.",
      requirements: "7+ years in Nigerian banking or OFI compliance; ACAMS or ICA diploma; direct CBN examination experience.",
    },
    {
      slug: "post-acquisition-integration-lead-zuripay",
      postedById: sellerRegional.id,
      businessSlug: "zuri-pay",
      title: "Post-Acquisition Integration Lead",
      companyName: "Zuri Pay",
      functionCategory: "Operations",
      employmentType: "FULL_TIME" as EmploymentType,
      locationLabel: "Nairobi, Kenya",
      countryName: "Kenya",
      city: "Nairobi",
      salaryMinUsd: 60000,
      salaryMaxUsd: 80000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$60k–80k / yr",
      daysAgo: 4,
      description: "Coordinate 100-day post-acquisition operational, treasury, and CBK governance integration following strategic M&A.",
      requirements: "Proven fintech M&A integration track record across East Africa; strong merchant acquiring operations fluency.",
    },
    {
      slug: "acquisition-due-diligence-analyst-charterly",
      postedById: proUser.id,
      businessSlug: null,
      title: "Acquisition Due Diligence Analyst",
      companyName: "Charterly Partners",
      functionCategory: "Deal advisory",
      employmentType: "CONTRACT" as EmploymentType,
      locationLabel: "Remote (Africa)",
      countryName: "Pan-Africa",
      city: "Remote",
      salaryMinUsd: 4000,
      salaryMaxUsd: 6000,
      salaryPeriod: "MONTH",
      salaryDisplay: "$4k–6k / month",
      daysAgo: 5,
      description: "Support buy-side financial quality-of-earnings, unit economics, and regulatory data room reviews for licensed fintech acquisitions.",
      requirements: "3–5 years in financial advisory, transaction services, or PE; strong financial modelling in regulated fintech.",
    },
    {
      slug: "head-of-risk-nile-crest-bank",
      postedById: sellerRegional.id,
      businessSlug: "nile-crest-bank",
      title: "Head of Risk",
      companyName: "Nile Crest Bank",
      functionCategory: "Risk",
      employmentType: "FULL_TIME" as EmploymentType,
      locationLabel: "Kampala, Uganda",
      countryName: "Uganda",
      city: "Kampala",
      salaryMinUsd: 70000,
      salaryMaxUsd: 95000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$70k–95k / yr",
      daysAgo: 7,
      description: "Oversee enterprise credit, market, liquidity, and operational risk frameworks under Bank of Uganda prudential standards.",
      requirements: "10+ years senior commercial banking risk leadership in East Africa; Basel II/III capital adequacy expertise.",
    },
    {
      slug: "regulatory-affairs-manager-savanna-remit",
      postedById: sellerRegional.id,
      businessSlug: "savanna-remit",
      title: "Regulatory Affairs Manager",
      companyName: "Savanna Remit",
      functionCategory: "Compliance",
      employmentType: "HYBRID" as EmploymentType,
      locationLabel: "Accra, Ghana",
      countryName: "Ghana",
      city: "Accra",
      salaryMinUsd: 40000,
      salaryMaxUsd: 55000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$40k–55k / yr",
      daysAgo: 7,
      description: "Manage Bank of Ghana licensing filings, Act 987 corridor approvals, and cross-border remittance partner audits.",
      requirements: "5+ years regulatory affairs or legal compliance in Ghanaian payments or remittance operations.",
    },
    {
      slug: "payments-product-manager-gatelynx",
      postedById: sellerNg.id,
      businessSlug: "gatelynx",
      title: "Payments Product Manager",
      companyName: "GateLynx",
      functionCategory: "Product",
      employmentType: "HYBRID" as EmploymentType,
      locationLabel: "Lagos, Nigeria",
      countryName: "Nigeria",
      city: "Lagos",
      salaryMinUsd: 45000,
      salaryMaxUsd: 70000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$45k–70k / yr",
      daysAgo: 14,
      description: "Own virtual account settlement, multi-switch card routing, and enterprise merchant checkout APIs.",
      requirements: "4+ years shipping Nigerian payment gateway or bank API products with measurable uptime improvements.",
    },
    {
      slug: "credit-risk-modeller-cape-lending",
      postedById: sellerRegional.id,
      businessSlug: "cape-lending-co",
      title: "Credit Risk Modeller",
      companyName: "Cape Lending Co",
      functionCategory: "Risk",
      employmentType: "FULL_TIME" as EmploymentType,
      locationLabel: "Cape Town, South Africa",
      countryName: "South Africa",
      city: "Cape Town",
      salaryMinUsd: 55000,
      salaryMaxUsd: 75000,
      salaryPeriod: "YEAR",
      salaryDisplay: "$55k–75k / yr",
      daysAgo: 14,
      description: "Build PD/LGD scorecards, DebiCheck affordability models, and vintage loss forecasting for NCR-regulated lending.",
      requirements: "Quantitative degree + 4 years South African retail credit risk modelling with Python/SQL.",
    },
    {
      slug: "fractional-cfo-acquisition-targets-charterly",
      postedById: proUser.id,
      businessSlug: null,
      title: "Fractional CFO for Acquisition Targets",
      companyName: "Charterly Partners",
      functionCategory: "Finance",
      employmentType: "REMOTE" as EmploymentType,
      locationLabel: "Remote (Africa)",
      countryName: "Pan-Africa",
      city: "Remote",
      salaryMinUsd: 5000,
      salaryMaxUsd: 8000,
      salaryPeriod: "MONTH",
      salaryDisplay: "$5k–8k / month",
      daysAgo: 21,
      description: "Prepare sell-side financial institutions for institutional M&A diligence, IFRS audit readiness, and data room assembly.",
      requirements: "CA/ACCA/CPA with 8+ years CFO or controller experience in regulated African fintech or microfinance.",
    },
  ];

  for (const j of jobsSeed) {
    const biz = j.businessSlug ? seededBusinesses.get(j.businessSlug) : null;
    await prisma.job.upsert({
      where: { slug: j.slug },
      update: {},
      create: {
        slug: j.slug,
        postedById: j.postedById,
        businessId: biz?.businessId ?? null,
        title: j.title,
        companyName: j.companyName,
        functionCategory: j.functionCategory,
        employmentType: j.employmentType,
        locationLabel: j.locationLabel,
        countryName: j.countryName,
        city: j.city,
        salaryMinUsd: j.salaryMinUsd,
        salaryMaxUsd: j.salaryMaxUsd,
        salaryPeriod: j.salaryPeriod,
        salaryDisplay: j.salaryDisplay,
        description: j.description,
        requirements: j.requirements,
        isDemonstrationData: true,
        postedAt: new Date(Date.now() - j.daysAgo * 24 * 60 * 60 * 1000),
      },
    });
  }

  // 7. Seed Buyer Shortlist, Comparison Group, Sample NDA & Offer for realistic dashboards
  const zuri = seededBusinesses.get("zuri-pay");
  const paynest = seededBusinesses.get("paynest-microfinance-bank");
  const savanna = seededBusinesses.get("savanna-remit");

  if (zuri && paynest && savanna) {
    await prisma.savedBusiness.upsert({
      where: { userId_listingId: { userId: buyerUser.id, listingId: zuri.listingId } },
      update: {},
      create: { userId: buyerUser.id, listingId: zuri.listingId, notes: "Strong East African PSP corridor fit" },
    });

    await prisma.savedBusiness.upsert({
      where: { userId_listingId: { userId: buyerUser.id, listingId: paynest.listingId } },
      update: {},
      create: { userId: buyerUser.id, listingId: paynest.listingId, notes: "Nigeria MFB expansion candidate" },
    });

    const existingGroup = await prisma.comparisonGroup.findFirst({
      where: { userId: buyerUser.id },
    });
    if (!existingGroup) {
      await prisma.comparisonGroup.create({
        data: {
          userId: buyerUser.id,
          name: "East & West Africa PSP/MFB Shortlist",
          items: {
            create: [
              { listingId: zuri.listingId, position: 0 },
              { listingId: paynest.listingId, position: 1 },
              { listingId: savanna.listingId, position: 2 },
            ],
          },
        },
      });
    }

    // Pending NDA on Zuri Pay so seller & buyer dashboards demonstrate real NDA workflow
    await prisma.ndaRequest.upsert({
      where: { listingId_buyerId: { listingId: zuri.listingId, buyerId: buyerUser.id } },
      update: {},
      create: {
        listingId: zuri.listingId,
        buyerId: buyerUser.id,
        status: "PENDING_SELLER_REVIEW",
        buyerEntityName: "Kestrel Pan-African Fintech Fund LP",
        buyerJurisdiction: "Kenya / Mauritius",
        buyerRoleTitle: "Managing Partner, M&A",
        fundingOverview: "Committed institutional equity fund ($120M AUM) with East African PSP experience.",
        acquisitionPurpose: "Evaluating 100% strategic acquisition for East African merchant acquiring expansion.",
      },
    });
  }

  // Seed initial genesis audit entry if empty
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: {
        actorId: adminUser.id,
        actorRole: "ADMIN",
        action: "PLATFORM_SEED_INITIALIZED",
        targetType: "System",
        metadata: { demonstrationListings: 8, demonstrationJobs: 8 },
        prevHash: null,
        entryHash: sha256("GENESIS:PLATFORM_SEED_INITIALIZED"),
      },
    });
  }

  console.log("Charterly seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
