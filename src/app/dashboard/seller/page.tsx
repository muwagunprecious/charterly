import Link from "next/link";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "./layout-data";
import { Badge, Button, Card, VerificationBadge } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SellerOverviewPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, businesses, ndas, offers, accessLogs] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.business.findMany({
      where: { ownerId: user.id, deletedAt: null },
      include: { listing: true, country: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.ndaRequest.findMany({
      where: { listing: { business: { ownerId: user.id } } },
      include: { listing: { include: { business: true } }, buyer: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.offer.findMany({
      where: { listing: { business: { ownerId: user.id } } },
      include: { listing: { include: { business: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.dataRoomAccessLog.findMany({
      where: { dataRoom: { business: { ownerId: user.id } } },
      include: {
        user: { select: { fullName: true, email: true } },
        document: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const activeCount = businesses.filter((b) => b.listing?.status === "ACTIVE").length;
  const pendingCount = businesses.filter(
    (b) => b.listing?.verificationStatus === "PENDING_VERIFICATION"
  ).length;

  return (
    <DashboardShell
      title="Seller Command Center"
      subtitle={`Signed in as ${user.fullName} · Manage licensed entity listings, NDA approvals, data rooms, and offers.`}
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total listings</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{businesses.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Active / Pending</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">
            {activeCount} <span className="text-sm text-[var(--muted-foreground)]">/ {pendingCount}</span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">NDA requests</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{ndas.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Indicative offers</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{offers.length}</p>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Your licensed entities</h2>
            <Link href="/dashboard/seller/listings/new">
              <Button size="sm" variant="outline" className="rounded-full">
                New listing
              </Button>
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {businesses.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs"
              >
                <div>
                  <Link href={`/businesses/${b.slug}`} className="font-semibold hover:text-[var(--primary)]">
                    {b.name}
                  </Link>
                  <p className="text-[var(--muted-foreground)]">
                    {b.country.name} · Data room {b.listing?.dataRoomReadinessPct ?? 0}%
                  </p>
                </div>
                {b.listing ? <VerificationBadge status={b.listing.verificationStatus} /> : null}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent buyer offers & NDAs</h2>
            <Link href="/dashboard/seller/offers" className="text-xs text-[var(--primary)] hover:underline">
              Manage offers
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {offers.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs">
                <div>
                  <p className="font-semibold">{o.listing.business.name}</p>
                  <p className="tabular-nums text-[var(--muted-foreground)]">
                    {formatUsdCompact(decimalToNumber(o.offerAmountUsd))}
                  </p>
                </div>
                <Badge variant="pending">{o.status.replaceAll("_", " ")}</Badge>
              </div>
            ))}
            {ndas.slice(0, 3).map((n) => (
              <div key={n.id} className="flex items-center justify-between rounded-lg bg-[var(--surface)] p-3 text-xs">
                <div>
                  <p className="font-semibold">{n.buyerEntityName}</p>
                  <p className="text-[var(--muted-foreground)]">NDA · {n.listing.business.name}</p>
                </div>
                <Badge variant="neutral">{n.status.replaceAll("_", " ")}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-sm font-semibold">Data room access audit trail</h2>
        <div className="mt-3 space-y-2 text-xs">
          {accessLogs.length === 0 ? (
            <p className="text-[var(--muted-foreground)]">No buyer document downloads logged yet.</p>
          ) : (
            accessLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between border-b border-[var(--border)] py-2 last:border-0">
                <span>
                  <strong>{log.user.fullName}</strong> ({log.user.email}) — {log.action}{" "}
                  {log.document?.title ? `on "${log.document.title}"` : ""}
                </span>
                <span className="text-[var(--muted-foreground)]">{log.createdAt.toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </Card>
    </DashboardShell>
  );
}
