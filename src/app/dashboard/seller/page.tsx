"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { Badge, Button, Card, VerificationBadge } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export function getSellerNav(pendingNdas: number, openOffers: number): DashboardNavItem[] {
  return [
    { href: "/dashboard/seller", label: "Overview", icon: "overview" },
    { href: "/dashboard/seller/listings", label: "My listings", icon: "listings" },
    { href: "/dashboard/seller/listings/new", label: "List a business", icon: "new" },
    { href: "/dashboard/seller/ndas", label: "NDA requests", icon: "ndas", badge: pendingNdas },
    { href: "/dashboard/seller/offers", label: "Offers", icon: "offers", badge: openOffers },
    { href: "/dashboard/seller/data-rooms", label: "Data rooms", icon: "dataroom" },
    { href: "/dashboard/seller/analytics", label: "Analytics", icon: "analytics" },
  ];
}

export default function SellerOverviewPage() {
  const { currentUser, businesses, ndas, offers } = useDemoStore();
  const mine = businesses.filter(
    (b) => currentUser?.role === "ADMIN" || b.ownerId === (currentUser?.id ?? "user-seller-ke")
  );
  const activeCount = mine.filter((b) => b.listingStatus === "ACTIVE").length;
  const pendingCount = mine.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED" || o.status === "UNDER_REVIEW").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="Seller Command Center"
        subtitle={`Signed in as ${currentUser?.fullName ?? "Seller"} · Manage licensed entity listings, NDA approvals, data rooms, and offers.`}
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">Total listings</p>
            <p className="mt-1 tabular-nums text-2xl font-semibold">{mine.length}</p>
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
                <Button size="sm" variant="outline">
                  New listing
                </Button>
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {mine.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs">
                  <div>
                    <Link href={`/businesses/${b.slug}`} className="font-semibold hover:text-[var(--primary)]">
                      {b.name}
                    </Link>
                    <p className="text-[var(--muted-foreground)]">
                      {b.countryName} · Data room {b.dataRoomReadinessPct}%
                    </p>
                  </div>
                  <VerificationBadge status={b.verificationStatus} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent buyer offers &amp; NDAs</h2>
              <Link href="/dashboard/seller/offers" className="text-xs text-[var(--primary)] hover:underline">
                Manage offers
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {offers.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{o.businessName}</p>
                    <p className="tabular-nums text-[var(--muted-foreground)]">{formatUsdCompact(o.offerAmountUsd)}</p>
                  </div>
                  <Badge variant="pending">{o.status.replaceAll("_", " ")}</Badge>
                </div>
              ))}
              {ndas.slice(0, 3).map((n) => (
                <div key={n.id} className="flex items-center justify-between rounded-lg bg-[var(--surface)] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{n.buyerEntityName}</p>
                    <p className="text-[var(--muted-foreground)]">NDA · {n.businessName}</p>
                  </div>
                  <Badge variant="neutral">{n.status.replaceAll("_", " ")}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
