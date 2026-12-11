"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "./listing-card";
import { Button, Card, EmptyState, Input, Select, SkeletonCard } from "@/components/ui/primitives";
import type { PublicListingCardDto } from "@/modules/businesses/listing.service";

interface FilterOptions {
  countries: Array<{ code: string; name: string }>;
  categories: Array<{ slug: string; name: string }>;
}

export function MarketplaceBrowser({
  initialItems,
  initialTotal,
  options,
}: {
  initialItems: PublicListingCardDto[];
  initialTotal: number;
  options: FilterOptions;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = React.useState(searchParams.get("q") ?? "");
  const [country, setCountry] = React.useState(searchParams.get("country") ?? "ALL");
  const [category, setCategory] = React.useState(searchParams.get("category") ?? "ALL");
  const [priceBand, setPriceBand] = React.useState(searchParams.get("priceBand") ?? "ALL");
  const [sort, setSort] = React.useState(searchParams.get("sort") ?? "featured");
  const [verifiedOnly, setVerifiedOnly] = React.useState(searchParams.get("verifiedOnly") === "true");
  const [minReadiness, setMinReadiness] = React.useState(searchParams.get("minReadiness") ?? "");
  const [minYear, setMinYear] = React.useState(searchParams.get("minYear") ?? "");
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const [items, setItems] = React.useState<PublicListingCardDto[]>(initialItems);
  const [totalCount, setTotalCount] = React.useState(initialTotal);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(Math.max(1, Math.ceil(initialTotal / 12)));
  const [loading, setLoading] = React.useState(false);

  const fetchListings = React.useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (country !== "ALL") params.set("country", country);
        if (category !== "ALL") params.set("category", category);
        if (priceBand !== "ALL") params.set("priceBand", priceBand);
        if (sort !== "featured") params.set("sort", sort);
        if (verifiedOnly) params.set("verifiedOnly", "true");
        if (minReadiness) params.set("minReadiness", minReadiness);
        if (minYear) params.set("minYear", minYear);
        params.set("page", String(targetPage));

        const queryStr = params.toString();
        router.replace(queryStr ? `/businesses?${queryStr}` : "/businesses", { scroll: false });

        const res = await fetch(`/api/businesses?${queryStr}`);
        if (res.ok) {
          const data = await res.json();
          setItems(data.items);
          setTotalCount(data.totalCount);
          setPage(data.page);
          setTotalPages(data.totalPages);
        }
      } finally {
        setLoading(false);
      }
    },
    [q, country, category, priceBand, sort, verifiedOnly, minReadiness, minYear, router]
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchListings]);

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
      {/* Search & Primary Filters */}
      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--muted-foreground)]" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, country, regulator or licence"
              className="pl-9"
              aria-label="Search licensed businesses"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by licence category"
            >
              <option value="ALL">All licence types</option>
              {options.categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter by country"
            >
              <option value="ALL">All countries</option>
              {options.countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              value={priceBand}
              onChange={(e) => setPriceBand(e.target.value)}
              aria-label="Filter by asking price"
            >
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
              {totalCount} {totalCount === 1 ? "listing" : "listings"}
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

      {/* Results Grid */}
      {loading ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No matching licensed businesses"
            description="Adjust your country, licence type, or asking price filters to inspect other regulated acquisition opportunities."
            action={<Button onClick={resetFilters}>Reset filters</Button>}
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {items.map((listing) => (
            <ListingCard key={listing.listingId} listing={listing} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => fetchListings(page - 1)}
          >
            Previous
          </Button>
          <span className="px-3 text-xs text-[var(--muted-foreground)]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => fetchListings(page + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
