import { Suspense } from "react";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { SkeletonCard } from "@/components/ui/primitives";

export default function BusinessesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-normal tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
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
        <MarketplaceBrowser />
      </Suspense>
    </div>
  );
}
