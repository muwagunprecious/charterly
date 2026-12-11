import Link from "next/link";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "./layout-data";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BuyerOverviewPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, savedCount, ndaCount, approvedRoomsCount, activeOffersCount, recentNdas, recentNotifs] =
    await Promise.all([
      getBuyerNavItems(user.id),
      prisma.savedBusiness.count({ where: { userId: user.id } }),
      prisma.ndaRequest.count({ where: { buyerId: user.id } }),
      prisma.dataRoomAccess.count({ where: { userId: user.id, revokedAt: null } }),
      prisma.offer.count({
        where: { buyerId: user.id, status: { notIn: ["WITHDRAWN", "REJECTED"] } },
      }),
      prisma.ndaRequest.findMany({
        where: { buyerId: user.id },
        include: { listing: { include: { business: { include: { country: true } } } } },
        orderBy: { updatedAt: "desc" },
        take: 4,
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    ]);

  const metrics = [
    { label: "Saved businesses", value: savedCount, href: "/dashboard/buyer/shortlist" },
    { label: "NDA requests", value: ndaCount, href: "/dashboard/buyer/ndas" },
    { label: "Approved data rooms", value: approvedRoomsCount, href: "/dashboard/buyer/ndas" },
    { label: "Active offers", value: activeOffersCount, href: "/dashboard/buyer/offers" },
  ];

  const recentOffers = await prisma.offer.findMany({
    where: { buyerId: user.id },
    include: { listing: { include: { business: true } } },
    orderBy: { updatedAt: "desc" },
    take: 3,
  });

  return (
    <DashboardShell
      title="Buyer Acquisition Workspace"
      subtitle={`Signed in as ${user.fullName} · Manage shortlists, NDA execution, data rooms, and indicative offers.`}
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map((m) => (
          <Link key={m.label} href={m.href}>
            <Card className="p-4 transition-colors hover:border-[var(--primary)]">
              <p className="text-xs text-[var(--muted-foreground)]">{m.label}</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold text-[var(--foreground)]">
                {m.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">NDA & data room status</h2>
            <Link href="/dashboard/buyer/ndas" className="text-xs text-[var(--primary)] hover:underline">
              Manage all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentNdas.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No NDA requests yet. Browse the marketplace to request confidential data room access.
              </p>
            ) : (
              recentNdas.map((nda) => (
                <div
                  key={nda.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">
                      {nda.listing.business.name}
                    </p>
                    <p className="text-[var(--muted-foreground)]">
                      {nda.listing.business.country.name}
                    </p>
                  </div>
                  <Badge
                    variant={
                      nda.status === "SIGNED_ACTIVE"
                        ? "verified"
                        : nda.status === "REJECTED" || nda.status === "REVOKED"
                          ? "rejected"
                          : "pending"
                    }
                  >
                    {nda.status.replaceAll("_", " ")}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent indicative offers</h2>
            <Link href="/dashboard/buyer/offers" className="text-xs text-[var(--primary)] hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentOffers.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No indicative offers submitted yet.
              </p>
            ) : (
              recentOffers.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">{o.listing.business.name}</p>
                    <p className="tabular-nums text-[var(--muted-foreground)]">
                      {formatUsdCompact(decimalToNumber(o.offerAmountUsd))} ·{" "}
                      {decimalToNumber(o.sharesSoughtPercent)}% stake
                    </p>
                  </div>
                  <Badge variant="neutral">{o.status.replaceAll("_", " ")}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent notifications</h2>
          <Link href="/dashboard/buyer/notifications" className="text-xs text-[var(--primary)] hover:underline">
            View inbox
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {recentNotifs.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No recent notifications.</p>
          ) : (
            recentNotifs.map((n) => (
              <div key={n.id} className="rounded-lg bg-[var(--surface)] p-3 text-xs">
                <p className="font-semibold text-[var(--foreground)]">{n.title}</p>
                <p className="mt-0.5 text-[var(--muted-foreground)]">{n.message}</p>
              </div>
            ))
          )}
        </div>
        <div className="mt-4">
          <Link href="/businesses">
            <Button variant="outline" size="sm" className="rounded-full">
              Discover new opportunities
            </Button>
          </Link>
        </div>
      </Card>
    </DashboardShell>
  );
}
