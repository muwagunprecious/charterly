import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { queryMarketplaceListings } from "@/modules/businesses/listing.service";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { SkeletonCard } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const country = typeof sp.country === "string" ? sp.country : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const priceBand = typeof sp.priceBand === "string" ? sp.priceBand : undefined;
  const sort =
    sp.sort === "recent" ||
    sp.sort === "price_asc" ||
    sp.sort === "price_desc" ||
    sp.sort === "revenue_desc" ||
    sp.sort === "profit_desc"
      ? sp.sort
      : "featured";

  const [listings, countries, categories] = await Promise.all([
    queryMarketplaceListings({ q, country, category, priceBand, sort }),
    prisma.country.findMany({ where: { isSupported: true }, orderBy: { name: "asc" }, select: { code: true, name: true } }),
    prisma.businessCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Licensed businesses for sale
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
          Filter by licence type, country, regulator, and asking range. Shortlist up to three and
          compare them side by side.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-5 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        <MarketplaceBrowser
          initialItems={listings.items}
          initialTotal={listings.totalCount}
          options={{ countries, categories }}
        />
      </Suspense>
    </div>
  );
}
