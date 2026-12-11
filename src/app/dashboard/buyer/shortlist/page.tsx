import Link from "next/link";
import { Bookmark } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "../layout-data";
import { Badge, Button, Card, EmptyState, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";
import { RemoveShortlistButton } from "@/components/dashboards/buyer-clients";

export const dynamic = "force-dynamic";

export default async function BuyerShortlistPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, saved] = await Promise.all([
    getBuyerNavItems(user.id),
    prisma.savedBusiness.findMany({
      where: { userId: user.id },
      include: {
        listing: {
          include: {
            business: {
              include: { country: true, category: true, licences: { include: { regulator: true }, take: 1 } },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="My Shortlist"
      subtitle="Saved licensed financial businesses under active evaluation."
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your shortlist is empty"
          description="Save acquisition opportunities from the marketplace to track verification status, data room readiness, and valuation ranges."
          action={
            <Link href="/businesses">
              <Button>Explore businesses</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {saved.map((item) => {
            const b = item.listing.business;
            return (
              <Card key={item.id} className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{b.country.name}</Badge>
                  <VerificationBadge status={item.listing.verificationStatus} />
                </div>
                <Link
                  href={`/businesses/${b.slug}`}
                  className="mt-3 block text-lg font-semibold hover:text-[var(--primary)]"
                >
                  {b.name}
                </Link>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {b.category.name} · {b.licences[0]?.regulator.name ?? "—"}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[var(--border)] py-3 text-xs">
                  <div>
                    <span className="text-[var(--muted-foreground)]">Revenue</span>
                    <p className="tabular-nums font-semibold">
                      {formatUsdCompact(decimalToNumber(item.listing.annualRevenueUsd))}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Profit</span>
                    <p className="tabular-nums font-semibold">
                      {formatUsdCompact(decimalToNumber(item.listing.netProfitUsd))}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Asking</span>
                    <p className="tabular-nums font-semibold">
                      {formatAskingRange(
                        decimalToNumber(item.listing.askingPriceMinUsd),
                        decimalToNumber(item.listing.askingPriceMaxUsd)
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <RemoveShortlistButton listingId={item.listingId} />
                  <Link href={`/businesses/${b.slug}`}>
                    <Button variant="outline" size="sm" className="rounded-full">
                      View profile
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
