"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../page";
import { Badge, Card } from "@/components/ui/primitives";

export default function SellerAnalyticsPage() {
  const { currentUser, businesses, ndas, offers } = useDemoStore();
  const mine = businesses.filter(
    (b) => currentUser?.role === "ADMIN" || b.ownerId === (currentUser?.id ?? "user-seller-ke")
  );
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="Listing Performance & Funnel Analytics"
        subtitle="Track buyer NDA requests, data room readiness, and indicative offer conversions."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        <div className="space-y-4">
          {mine.map((b) => (
            <Card key={b.id} className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">{b.name}</h2>
                <Badge variant="sage">Data room {b.dataRoomReadinessPct}% ready</Badge>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
                <div className="rounded-lg bg-[var(--surface)] p-3">
                  <span className="text-[var(--muted-foreground)]">NDA requests</span>
                  <p className="mt-1 tabular-nums text-xl font-semibold">
                    {ndas.filter((n) => n.listingId === b.listingId).length}
                  </p>
                </div>
                <div className="rounded-lg bg-[var(--surface)] p-3">
                  <span className="text-[var(--muted-foreground)]">Indicative offers</span>
                  <p className="mt-1 tabular-nums text-xl font-semibold">
                    {offers.filter((o) => o.listingId === b.listingId).length}
                  </p>
                </div>
                <div className="rounded-lg bg-[var(--surface)] p-3">
                  <span className="text-[var(--muted-foreground)]">Verification</span>
                  <p className="mt-1 font-semibold">{b.verificationStatus}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
