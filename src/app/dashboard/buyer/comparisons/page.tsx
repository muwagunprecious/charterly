import Link from "next/link";
import { Scale } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "../layout-data";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BuyerComparisonsPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, groups] = await Promise.all([
    getBuyerNavItems(user.id),
    prisma.comparisonGroup.findMany({
      where: { userId: user.id },
      include: {
        items: {
          orderBy: { position: "asc" },
          include: {
            listing: {
              include: {
                business: { include: { country: true, category: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Saved Comparisons"
      subtitle="Previously saved side-by-side acquisition comparisons."
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      {groups.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No saved comparison groups"
          description="Select up to three businesses on the marketplace and save a comparison from the Compare page."
          action={
            <Link href="/compare">
              <Button>Open comparison tool</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <Card key={g.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">{g.name}</h2>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Saved {g.createdAt.toLocaleDateString()} · {g.items.length} businesses
                  </p>
                </div>
                <Link href="/compare">
                  <Button variant="outline" size="sm" className="rounded-full">
                    Open comparison engine
                  </Button>
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {g.items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/businesses/${item.listing.business.slug}`}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-xs hover:border-[var(--primary)]"
                  >
                    <p className="font-semibold text-[var(--foreground)]">
                      {item.listing.business.name}
                    </p>
                    <p className="mt-0.5 text-[var(--muted-foreground)]">
                      {item.listing.business.country.name} · {item.listing.business.category.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="tabular-nums font-medium">
                        Rev {formatUsdCompact(decimalToNumber(item.listing.annualRevenueUsd))}
                      </span>
                      <Badge variant="sage">
                        {formatAskingRange(
                          decimalToNumber(item.listing.askingPriceMinUsd),
                          decimalToNumber(item.listing.askingPriceMaxUsd)
                        )}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
