import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../layout-data";
import { Badge, Button, Card, EmptyState, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SellerListingsPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, businesses] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.business.findMany({
      where: { ownerId: user.id, deletedAt: null },
      include: {
        country: true,
        category: true,
        listing: true,
        licences: { include: { regulator: true }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="My Business Listings"
      subtitle="Manage verification status, pricing ranges, and data room readiness."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      <div className="mb-4 flex justify-end">
        <Link href="/dashboard/seller/listings/new">
          <Button className="rounded-full">
            <Plus className="h-4 w-4" />
            Create new listing
          </Button>
        </Link>
      </div>

      {businesses.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No licensed businesses listed yet"
          description="Use the 6-step onboarding wizard to submit your regulated institution for Charterly compliance review."
          action={
            <Link href="/dashboard/seller/listings/new">
              <Button>Start listing wizard</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {businesses.map((b) => (
            <Card key={b.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{b.name}</h2>
                    <Badge variant="outline">{b.country.name}</Badge>
                    {b.listing ? <Badge variant="neutral">{b.listing.status}</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {b.category.name} · {b.licences[0]?.regulator.name ?? "—"} · Est.{" "}
                    {b.yearEstablished}
                  </p>
                </div>
                {b.listing ? <VerificationBadge status={b.listing.verificationStatus} /> : null}
              </div>

              {b.listing ? (
                <div className="mt-4 grid grid-cols-3 gap-4 border-y border-[var(--border)] py-3 text-xs">
                  <div>
                    <span className="text-[var(--muted-foreground)]">Revenue</span>
                    <p className="tabular-nums font-semibold">
                      {formatUsdCompact(decimalToNumber(b.listing.annualRevenueUsd))}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Asking</span>
                    <p className="tabular-nums font-semibold">
                      {formatAskingRange(
                        decimalToNumber(b.listing.askingPriceMinUsd),
                        decimalToNumber(b.listing.askingPriceMaxUsd)
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Data room</span>
                    <p className="tabular-nums font-semibold">{b.listing.dataRoomReadinessPct}% ready</p>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/dashboard/seller/listings/${b.id}/edit`}>
                  <Button variant="outline" size="sm">
                    Edit listing
                  </Button>
                </Link>
                <Link href="/dashboard/seller/data-rooms">
                  <Button variant="secondary" size="sm">
                    Manage data room
                  </Button>
                </Link>
                <Link href={`/businesses/${b.slug}`}>
                  <Button variant="ghost" size="sm">
                    Preview public page
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
