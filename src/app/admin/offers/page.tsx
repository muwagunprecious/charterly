"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export default function AdminOffersPage() {
  const { businesses, offers } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Deal & Indicative Offer Monitor"
        subtitle="Track non-binding indicative offers across the marketplace."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {offers.map((o) => (
            <Card key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h2 className="font-semibold">
                  {o.businessName} — {formatUsdCompact(o.offerAmountUsd)}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Buyer: {o.buyerEntityName} · {o.sharesSoughtPercent}% stake · {o.proposedTimeline}
                </p>
              </div>
              <Badge variant="pending">{o.status.replaceAll("_", " ")}</Badge>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
