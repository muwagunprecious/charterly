"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Card } from "@/components/ui/primitives";

export default function AdminRegulatorsPage() {
  const { businesses, countries } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Financial Regulatory Authorities"
        subtitle="Central banks and licensing regulators across supported African jurisdictions."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {countries.map((c) => (
            <Card key={c.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{c.regulatorName}</span>
                  <Badge variant="sage">{c.regulatorShortName}</Badge>
                  <Badge variant="outline">{c.name}</Badge>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">{c.regulatorRules}</p>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
