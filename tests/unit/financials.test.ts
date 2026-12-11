import { describe, expect, it } from "vitest";
import {
  calculateDataRoomReadinessPct,
  calculateImpliedEarningsMultiple,
  calculateNetMarginPct,
  convertCurrencyToUsd,
} from "@/modules/businesses/financials";
import {
  businessWizardSchema,
  offerCreateSchema,
  registerSchema,
} from "@/modules/businesses/listing.schemas";

describe("Financial precision calculations", () => {
  it("computes Zuri Pay implied earnings multiple accurately (15.0x)", () => {
    const res = calculateImpliedEarningsMultiple({
      askingPriceMinUsd: 9_000_000,
      askingPriceMaxUsd: 12_000_000,
      netProfitUsd: 700_000,
    });
    expect(res.basis).toBe("EARNINGS_MIDPOINT");
    expect(res.multiple).toBe(15.0);
    expect(res.label).toBe("15.0× earnings");
  });

  it("returns INSUFFICIENT_DATA when net profit is zero or negative", () => {
    expect(
      calculateImpliedEarningsMultiple({
        askingPriceMinUsd: 2_000_000,
        askingPriceMaxUsd: 3_000_000,
        netProfitUsd: 0,
      }).multiple
    ).toBeNull();

    expect(
      calculateImpliedEarningsMultiple({
        askingPriceMinUsd: 2_000_000,
        askingPriceMaxUsd: 3_000_000,
        netProfitUsd: -250_000,
      }).basis
    ).toBe("INSUFFICIENT_DATA");
  });

  it("calculates net margin percentage and currency conversion cleanly", () => {
    expect(calculateNetMarginPct(4_200_000, 700_000)).toBe(16.67);
    expect(calculateNetMarginPct(0, 100)).toBeNull();
    expect(convertCurrencyToUsd(1_500_000_000, 0.00065)).toBe(975_000);
  });

  it("computes data room readiness percentage", () => {
    expect(calculateDataRoomReadinessPct([])).toBe(0);
    expect(
      calculateDataRoomReadinessPct([
        { isAvailable: true },
        { isAvailable: true },
        { isAvailable: true },
        { isAvailable: false },
      ])
    ).toBe(75);
  });
});

describe("Centralized Zod validation rules", () => {
  it("rejects ADMIN role escalation in public registration schema", () => {
    const parsed = registerSchema.safeParse({
      fullName: "Attacker",
      email: "attacker@example.com",
      password: "Password1",
      role: "ADMIN",
    });
    expect(parsed.success).toBe(false);
  });

  it("requires non-binding legal disclaimer acceptance on indicative offers", () => {
    const parsed = offerCreateSchema.safeParse({
      listingId: "11111111-1111-4111-8111-111111111111",
      offerAmountUsd: 8_000_000,
      dealStructure: "FULL_SHARE_PURCHASE",
      sharesSoughtPercent: 100,
      proposedTimeline: "120 days",
      fundingSource: "Committed fund capital",
      buyerBackground: "Regulated African payments holding company",
      messageToSeller: "Interested in pursuing full acquisition subject to diligence.",
      legalDisclaimerAccepted: false,
    });
    expect(parsed.success).toBe(false);
  });

  it("validates business wizard required fields", () => {
    const invalid = businessWizardSchema.safeParse({ name: "X" });
    expect(invalid.success).toBe(false);
  });
});
