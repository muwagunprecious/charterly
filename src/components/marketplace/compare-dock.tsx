"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Scale, X } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";

export function CompareDock() {
  const pathname = usePathname();
  const { items, removeItem, clearAll } = useCompare();

  if (items.length === 0 || pathname === "/compare") {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Business comparison selection"
      className="fixed bottom-4 left-4 right-20 z-40 md:bottom-5 md:left-1/2 md:right-auto md:w-full md:max-w-2xl md:-translate-x-1/2"
    >
      <div className="rounded-2xl border border-white/15 bg-[#0b0c0e]/95 p-3.5 text-white shadow-2xl backdrop-blur-md sm:px-5 sm:py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Scale className="h-3.5 w-3.5 text-[#608aff]" />
              <span>Compare businesses ({items.length}/3)</span>
              <span className="hidden text-[11px] font-normal text-white/60 sm:inline">
                {items.length < 2
                  ? "· Click + Compare on 1 more card"
                  : "· Ready for side-by-side benchmarking"}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {items.map((item) => (
                <span
                  key={item.listingId}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white"
                >
                  <span className="max-w-[130px] truncate">{item.name}</span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.listingId)}
                    aria-label={`Remove ${item.name} from comparison`}
                    className="rounded-full p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}

              {Array.from({ length: Math.max(0, 3 - items.length) }).map((_, i) => (
                <span
                  key={`slot-${i}`}
                  className="hidden rounded-full border border-dashed border-white/20 px-2.5 py-1 text-[11px] text-white/45 sm:inline-flex"
                >
                  + Select listing
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={clearAll}
              className="px-2.5 py-1.5 text-xs font-medium text-white/65 transition-colors hover:text-white"
            >
              Clear
            </button>
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b5cff] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0046d5]"
            >
              Compare now ({items.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
