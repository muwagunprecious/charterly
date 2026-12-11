import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUsdCompact(amount: number): string {
  if (!Number.isFinite(amount)) return "$0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  }
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    return `${sign}$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}$${abs.toFixed(0)}`;
}

export function formatAskingRange(minUsd: number, maxUsd: number): string {
  const minM = minUsd / 1_000_000;
  const maxM = maxUsd / 1_000_000;
  const fmt = (n: number) => (Number.isInteger(n) ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, ""));
  if (minUsd === maxUsd) {
    return formatUsdCompact(minUsd);
  }
  if (minUsd >= 1_000_000 && maxUsd >= 1_000_000) {
    return `$${fmt(minM)}–${fmt(maxM)}M`;
  }
  return `${formatUsdCompact(minUsd)}–${formatUsdCompact(maxUsd)}`;
}

export function formatNumberCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return "N/A";
  return new Intl.NumberFormat("en-US").format(value);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function sanitizeText(input: string): string {
  return input.replace(/[<>]/g, "").trim();
}
