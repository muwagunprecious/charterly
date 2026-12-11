"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export function getBuyerNav(unread: number): DashboardNavItem[] {
  return [
    { href: "/dashboard/buyer", label: "Overview", icon: "overview" },
    { href: "/dashboard/buyer/shortlist", label: "My shortlist", icon: "shortlist" },
    { href: "/dashboard/buyer/comparisons", label: "My comparisons", icon: "comparisons" },
    { href: "/dashboard/buyer/ndas", label: "NDA management", icon: "ndas" },
    { href: "/dashboard/buyer/offers", label: "My offers", icon: "offers" },
    { href: "/dashboard/buyer/notifications", label: "Notifications", icon: "notifications", badge: unread },
  ];
}

export default function BuyerOverviewPage() {
  const { currentUser, shortlistIds, ndas, offers, notifications } = useDemoStore();
  const buyerId = currentUser?.id ?? "user-buyer-1";
  const myNdas = ndas.filter((n) => n.buyerId === buyerId || currentUser?.role === "ADMIN");
  const myOffers = offers.filter((o) => o.buyerId === buyerId || currentUser?.role === "ADMIN");
  const approvedRooms = myNdas.filter((n) => n.status === "SIGNED_ACTIVE").length;
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="Buyer Acquisition Workspace"
        subtitle={`Signed in as ${currentUser?.fullName ?? "Buyer"} · Manage shortlists, NDA execution, data rooms, and indicative offers.`}
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Link href="/dashboard/buyer/shortlist">
            <Card className="p-4 hover:border-[var(--primary)]">
              <p className="text-xs text-[var(--muted-foreground)]">Saved businesses</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold">{shortlistIds.length}</p>
            </Card>
          </Link>
          <Link href="/dashboard/buyer/ndas">
            <Card className="p-4 hover:border-[var(--primary)]">
              <p className="text-xs text-[var(--muted-foreground)]">NDA requests</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold">{myNdas.length}</p>
            </Card>
          </Link>
          <Link href="/dashboard/buyer/ndas">
            <Card className="p-4 hover:border-[var(--primary)]">
              <p className="text-xs text-[var(--muted-foreground)]">Approved data rooms</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold">{approvedRooms}</p>
            </Card>
          </Link>
          <Link href="/dashboard/buyer/offers">
            <Card className="p-4 hover:border-[var(--primary)]">
              <p className="text-xs text-[var(--muted-foreground)]">Active offers</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold">{myOffers.length}</p>
            </Card>
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">NDA &amp; data room status</h2>
              <Link href="/dashboard/buyer/ndas" className="text-xs text-[var(--primary)] hover:underline">
                Manage all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {myNdas.map((nda) => (
                <div key={nda.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{nda.businessName}</p>
                    <p className="text-[var(--muted-foreground)]">{nda.countryName}</p>
                  </div>
                  <Badge variant={nda.status === "SIGNED_ACTIVE" ? "verified" : "pending"}>
                    {nda.status.replaceAll("_", " ")}
                  </Badge>
                </div>
              ))}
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
              {myOffers.map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{o.businessName}</p>
                    <p className="tabular-nums text-[var(--muted-foreground)]">
                      {formatUsdCompact(o.offerAmountUsd)} · {o.sharesSoughtPercent}% stake
                    </p>
                  </div>
                  <Badge variant="neutral">{o.status.replaceAll("_", " ")}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="mt-6">
          <Link href="/businesses">
            <Button variant="outline" size="sm">
              Discover new opportunities
            </Button>
          </Link>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
