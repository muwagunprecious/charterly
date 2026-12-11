/**
 * Precision financial math helpers using integer-scaled cents/basis-points
 * to avoid floating-point rounding drift in valuation calculations.
 */

export interface ImpliedMultipleResult {
  multiple: number | null;
  basis: "EARNINGS_MIDPOINT" | "INSUFFICIENT_DATA";
  label: string;
}

export function calculateImpliedEarningsMultiple(params: {
  askingPriceMinUsd: number;
  askingPriceMaxUsd: number;
  netProfitUsd: number;
}): ImpliedMultipleResult {
  const { askingPriceMinUsd, askingPriceMaxUsd, netProfitUsd } = params;

  if (
    !Number.isFinite(askingPriceMinUsd) ||
    !Number.isFinite(askingPriceMaxUsd) ||
    !Number.isFinite(netProfitUsd) ||
    netProfitUsd <= 0 ||
    askingPriceMinUsd <= 0 ||
    askingPriceMaxUsd < askingPriceMinUsd
  ) {
    return {
      multiple: null,
      basis: "INSUFFICIENT_DATA",
      label: "Insufficient positive earnings data",
    };
  }

  // Scale to cents (100x) using Math.round for exact integer midpoint
  const minCents = Math.round(askingPriceMinUsd * 100);
  const maxCents = Math.round(askingPriceMaxUsd * 100);
  const profitCents = Math.round(netProfitUsd * 100);

  const midpointCents = Math.round((minCents + maxCents) / 2);
  const multipleScaled10 = Math.round((midpointCents * 10) / profitCents);
  const multiple = multipleScaled10 / 10;

  return {
    multiple,
    basis: "EARNINGS_MIDPOINT",
    label: `${multiple.toFixed(1)}× earnings`,
  };
}

export function calculateNetMarginPct(revenueUsd: number, netProfitUsd: number): number | null {
  if (!Number.isFinite(revenueUsd) || !Number.isFinite(netProfitUsd) || revenueUsd <= 0) {
    return null;
  }
  const marginBasisPoints = Math.round((netProfitUsd / revenueUsd) * 10000);
  return marginBasisPoints / 100;
}

export function convertCurrencyToUsd(amountOriginal: number, fxRateToUsd: number): number {
  if (!Number.isFinite(amountOriginal) || !Number.isFinite(fxRateToUsd) || fxRateToUsd <= 0) {
    throw new Error("Invalid currency conversion inputs");
  }
  const scaled = Math.round(amountOriginal * fxRateToUsd * 100);
  return scaled / 100;
}

export function calculateDataRoomReadinessPct(
  documents: Array<{ isAvailable: boolean }>
): number {
  if (documents.length === 0) return 0;
  const available = documents.filter((d) => d.isAvailable).length;
  return Math.round((available / documents.length) * 100);
}
