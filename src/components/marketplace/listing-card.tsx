"use client";

import Link from "next/link";
import { Check, CheckSquare, Globe2, Square } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { CitySkylineVisual } from "@/components/marketplace/city-skyline-visual";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";
import type { PublicListingCardDto } from "@/modules/businesses/listing.service";

export function ListingCard({ listing }: { listing: PublicListingCardDto }) {
  const { isSelected, toggleItem } = useCompare();
  const selected = isSelected(listing.listingId);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#e2e8f0]/80 bg-[#f6f8fb] p-6 transition-all hover:border-[#0b5cff]/40 hover:bg-[#f1f5fa] dark:border-slate-700/70 dark:bg-[#162032] dark:hover:border-[#4f73ff]/60 sm:p-7">
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-stretch sm:justify-between">
        {/* Left column: clean IFB-style editorial hierarchy */}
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

            {/* Clean inline financial & readiness figures */}
            <p className="mt-3.5 tabular-nums text-xs font-medium text-[#0f172a] dark:text-slate-200">
              Rev {formatUsdCompact(listing.annualRevenueUsd)} · Net profit{" "}
              {formatUsdCompact(listing.netProfitUsd)} · Asking{" "}
              <span className="font-semibold">
                {formatAskingRange(listing.askingPriceMinUsd, listing.askingPriceMaxUsd)}
              </span>{" "}
              · Data room {listing.dataRoomReadinessPct}%
            </p>
          </div>

          {/* Bottom row: Globe Region/Country + Verification + Compare */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0f172a] dark:text-slate-200">
              <Globe2 className="h-4 w-4 text-[#475569] dark:text-slate-400" />
              {listing.countryRegion}, {listing.countryName}
            </span>

            <div className="flex items-center gap-3.5">
              {listing.verificationStatus === "VERIFIED" ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#047857] dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : (
                <span className="font-medium text-[#b45309] dark:text-amber-400">
                  Pending verification
                </span>
              )}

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
                className="inline-flex items-center gap-1.5 font-medium text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-white"
              >
                {selected ? (
                  <CheckSquare className="h-4 w-4 text-[#0b5cff]" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                Compare
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Full-height square monochrome architectural visual */}
        <Link href={`/businesses/${listing.slug}`} className="shrink-0 self-center sm:self-stretch">
          <CitySkylineVisual
            countryCode={listing.countryCode}
            label={listing.countryName}
          />
        </Link>
      </div>
    </article>
  );
}
