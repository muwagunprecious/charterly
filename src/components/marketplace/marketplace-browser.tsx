"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Scale, Search, SlidersHorizontal, X } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { ListingCard } from "./listing-card";
import { Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

export function MarketplaceBrowser() {
  const searchParams = useSearchParams();
  const { businesses, countries, categories } = useDemoStore();
  const { items: compareItems } = useCompare();

  const [q, setQ] = React.useState(searchParams.get("q") ?? "");
  const [country, setCountry] = React.useState(searchParams.get("country") ?? "ALL");
  const [category, setCategory] = React.useState(searchParams.get("category") ?? "ALL");
  const [priceBand, setPriceBand] = React.useState(searchParams.get("priceBand") ?? "ALL");
  const [sort, setSort] = React.useState(searchParams.get("sort") ?? "featured");
  const [verifiedOnly, setVerifiedOnly] = React.useState(searchParams.get("verifiedOnly") === "true");
  const [minReadiness, setMinReadiness] = React.useState(searchParams.get("minReadiness") ?? "");
  const [minYear, setMinYear] = React.useState(searchParams.get("minYear") ?? "");
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = businesses.filter((b) => {
      if (b.listingStatus !== "ACTIVE") return false;
      if (verifiedOnly && b.verificationStatus !== "VERIFIED") return false;
      if (country !== "ALL" && b.countryCode !== country) return false;
      if (category !== "ALL" && b.categorySlug !== category) return false;
      if (minReadiness && b.dataRoomReadinessPct < Number(minReadiness)) return false;
      if (minYear && b.yearEstablished < Number(minYear)) return false;

      if (priceBand !== "ALL") {
        if (priceBand === "UNDER_1M" && b.askingPriceMaxUsd > 1_000_000) return false;
        if (priceBand === "1M_5M" && (b.askingPriceMinUsd < 1_000_000 || b.askingPriceMaxUsd > 5_000_000)) return false;
        if (priceBand === "5M_10M" && (b.askingPriceMinUsd < 5_000_000 || b.askingPriceMaxUsd > 10_000_000)) return false;
        if (priceBand === "10M_25M" && (b.askingPriceMinUsd < 10_000_000 || b.askingPriceMaxUsd > 25_000_000)) return false;
        if (priceBand === "25M_PLUS" && b.askingPriceMaxUsd <= 25_000_000) return false;
      }

      if (query) {
        const hay = `${b.name} ${b.summary} ${b.countryName} ${b.categoryName} ${b.regulatorName} ${b.regulatorShortName}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "recent") return b.publishedAt.localeCompare(a.publishedAt);
      if (sort === "price_asc") return a.askingPriceMinUsd - b.askingPriceMinUsd;
      if (sort === "price_desc") return b.askingPriceMaxUsd - a.askingPriceMaxUsd;
      if (sort === "revenue_desc") return b.annualRevenueUsd - a.annualRevenueUsd;
      if (sort === "profit_desc") return b.netProfitUsd - a.netProfitUsd;
      return Number(b.featured) - Number(a.featured);
    });
  }, [businesses, q, country, category, priceBand, sort, verifiedOnly, minReadiness, minYear]);

  function resetFilters() {
    setQ("");
    setCountry("ALL");
    setCategory("ALL");
    setPriceBand("ALL");
    setSort("featured");
    setVerifiedOnly(false);
    setMinReadiness("");
    setMinYear("");
  }

  return (
    <div>
      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--muted-foreground)]" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, country, regulator or licence"
              className="pl-9"
              aria-label="Search licensed businesses"
            />
          </div>

          <div className="md:col-span-3">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="ALL">All licence types</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="ALL">All countries</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select value={priceBand} onChange={(e) => setPriceBand(e.target.value)}>
              <option value="ALL">Any price</option>
              <option value="UNDER_1M">Under $1M</option>
              <option value="1M_5M">$1M–$5M</option>
              <option value="5M_10M">$5M–$10M</option>
              <option value="10M_25M">$10M–$25M</option>
              <option value="25M_PLUS">$25M+</option>
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--foreground)]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
              />
              Verified only
            </label>

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showAdvanced ? "Hide advanced filters" : "More filters"}
            </button>

            {(q || country !== "ALL" || category !== "ALL" || priceBand !== "ALL" || verifiedOnly || minReadiness || minYear) ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-3.5 w-3.5" />
                Clear all
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--muted-foreground)]">
              {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
            </span>
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 w-44 text-xs"
              aria-label="Sort listings"
            >
              <option value="featured">Featured</option>
              <option value="recent">Recently listed</option>
              <option value="price_asc">Lowest asking price</option>
              <option value="price_desc">Highest asking price</option>
              <option value="revenue_desc">Highest revenue</option>
              <option value="profit_desc">Highest net profit</option>
            </Select>
          </div>
        </div>

        {showAdvanced ? (
          <div className="mt-3 grid gap-3 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[var(--muted-foreground)]">
                Minimum Data Room Readiness (%)
              </label>
              <Select value={minReadiness} onChange={(e) => setMinReadiness(e.target.value)}>
                <option value="">Any readiness</option>
                <option value="50">50%+ ready</option>
                <option value="70">70%+ ready</option>
                <option value="85">85%+ ready</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--muted-foreground)]">
                Established on or after year
              </label>
              <Input
                type="number"
                placeholder="e.g. 2015"
                value={minYear}
                onChange={(e) => setMinYear(e.target.value)}
              />
            </div>
          </div>
        ) : null}
      </Card>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No matching licensed businesses"
            description="Adjust your country, licence type, or asking price filters to inspect other regulated acquisition opportunities."
            action={<Button onClick={resetFilters}>Reset filters</Button>}
          />
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 text-xs text-[#475569] dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
            <span className="inline-flex items-center gap-2">
              <Scale className="h-3.5 w-3.5 text-[#0b5cff]" />
              <span>
                Select <strong className="font-semibold text-[var(--foreground)]">+ Compare</strong>{" "}
                on up to 3 cards ({compareItems.length}/3 selected).
              </span>
            </span>
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b5cff] px-3 py-1 font-semibold text-white transition-colors hover:bg-[#0046d5]"
            >
              Open compare ({compareItems.length}/3)
            </Link>
          </div>
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            {filtered.map((listing) => (
              <ListingCard key={listing.listingId} listing={listing} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
