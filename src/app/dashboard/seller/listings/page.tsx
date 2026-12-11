"use client";

import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../page";
import { Badge, Button, Card, EmptyState, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";

export default function SellerListingsPage() {
  const { currentUser, businesses, ndas, offers } = useDemoStore();
  const mine = businesses.filter(
    (b) => currentUser?.role === "ADMIN" || b.ownerId === (currentUser?.id ?? "user-seller-ke")
  );
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="My Business Listings"
        subtitle="Manage verification status, pricing ranges, and data room readiness."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        <div className="mb-4 flex justify-end">
          <Link href="/dashboard/seller/listings/new">
            <Button>
              <Plus className="h-4 w-4" />
              Create new listing
            </Button>
          </Link>
        </div>

        {mine.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No licensed businesses listed yet"
            description="Use the 6-step onboarding wizard to submit your regulated institution."
            action={
              <Link href="/dashboard/seller/listings/new">
                <Button>Start listing wizard</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {mine.map((b) => (
              <Card key={b.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold">{b.name}</h2>
                      <Badge variant="outline">{b.countryName}</Badge>
                      <Badge variant="neutral">{b.listingStatus}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {b.categoryName} · {b.regulatorName} · Est. {b.yearEstablished}
                    </p>
                  </div>
                  <VerificationBadge status={b.verificationStatus} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-4 border-y border-[var(--border)] py-3 text-xs">
                  <div>
                    <span className="text-[var(--muted-foreground)]">Revenue</span>
                    <p className="tabular-nums font-semibold">{formatUsdCompact(b.annualRevenueUsd)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Asking</span>
                    <p className="tabular-nums font-semibold">
                      {formatAskingRange(b.askingPriceMinUsd, b.askingPriceMaxUsd)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Data room</span>
                    <p className="tabular-nums font-semibold">{b.dataRoomReadinessPct}% ready</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/dashboard/seller/listings/${b.id}/edit`}>
                    <Button variant="outline" size="sm">Edit listing</Button>
                  </Link>
                  <Link href="/dashboard/seller/data-rooms">
                    <Button variant="secondary" size="sm">Manage data room</Button>
                  </Link>
                  <Link href={`/businesses/${b.slug}`}>
                    <Button variant="ghost" size="sm">Preview public page</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
