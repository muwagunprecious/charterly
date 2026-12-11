"use client";

import Link from "next/link";
import { ArrowRight, Check, Globe2, Plus, Scale } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { CitySkylineVisual } from "@/components/marketplace/city-skyline-visual";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";
import type { DemoBusiness } from "@/lib/demo-data";

export function ListingCard({ listing }: { listing: DemoBusiness }) {
  const { isSelected, toggleItem } = useCompare();
  const selected = isSelected(listing.listingId);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#e2e8f0]/80 bg-[#f6f8fb] p-6 transition-all hover:border-[#0b5cff]/40 hover:bg-[#f1f5fa] dark:border-slate-700/70 dark:bg-[#162032] dark:hover:border-[#4f73ff]/60 sm:p-7">
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-stretch sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <Link
              href={`/businesses/${listing.slug}`}
              className="block text-xl font-normal leading-snug tracking-[-0.015em] text-[#0f172a] transition-colors group-hover:text-[#0b5cff] dark:text-white dark:group-hover:text-[#608aff] sm:text-[22px]"
            >
              {listing.name} — for sale
            </Link>

            <p className="mt-1 text-[13px] font-medium text-[#1660ff] dark:text-[#608aff]">
              {listing.categoryName} ({listing.regulatorName})
            </p>

            <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-[#334155] dark:text-slate-300">
              {listing.summary}
            </p>

            <p className="mt-3.5 tabular-nums text-xs font-medium text-[#0f172a] dark:text-slate-200">
              Rev {formatUsdCompact(listing.annualRevenueUsd)} · Net profit{" "}
              {formatUsdCompact(listing.netProfitUsd)} · Asking{" "}
              <span className="font-semibold">
                {formatAskingRange(listing.askingPriceMinUsd, listing.askingPriceMaxUsd)}
              </span>{" "}
              · Data room {listing.dataRoomReadinessPct}%
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0]/80 pt-3.5 text-xs dark:border-slate-700/70">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0f172a] dark:text-slate-200">
                <Globe2 className="h-3.5 w-3.5 text-[#475569] dark:text-slate-400" />
                {listing.countryRegion}, {listing.countryName}
              </span>

              {listing.verificationStatus === "VERIFIED" ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#047857] dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : (
                <span className="font-medium text-[#b45309] dark:text-amber-400">
                  Pending review
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleItem({
                    listingId: listing.listingId,
                    slug: listing.slug,
                    name: listing.name,
                    countryName: listing.countryName,
                    categoryName: listing.categoryName,
                  })
                }
                aria-pressed={selected}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selected
                    ? "border-[#0b5cff] bg-[#0b5cff] text-white hover:bg-[#0046d5]"
                    : "border-[#cbd5e1] bg-white text-[#0f172a] hover:border-[#0b5cff] hover:text-[#0b5cff] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-[#608aff]"
                }`}
              >
                {selected ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Added to compare
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5 text-[#0b5cff]" />
                    Compare
                  </>
                )}
              </button>

              {selected ? (
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-1 rounded-full bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e293b] dark:bg-white dark:text-[#0f172a]"
                >
                  <Scale className="h-3 w-3" />
                  Open
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        <Link href={`/businesses/${listing.slug}`} className="shrink-0 self-center sm:self-stretch">
          <CitySkylineVisual countryCode={listing.countryCode} label={listing.countryName} />
        </Link>
      </div>
    </article>
  );
}
