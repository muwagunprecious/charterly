"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";
import { toast } from "sonner";

export function getAdminNav(pendingVerifications: number): DashboardNavItem[] {
  return [
    { href: "/admin", label: "Overview", icon: "overview" },
    { href: "/admin/verifications", label: "Verifications", icon: "verifications", badge: pendingVerifications },
    { href: "/admin/businesses", label: "Marketplace", icon: "listings" },
    { href: "/admin/users", label: "Users & KYC", icon: "users" },
    { href: "/admin/documents", label: "Data room docs", icon: "documents" },
    { href: "/admin/ndas", label: "NDA monitor", icon: "ndas" },
    { href: "/admin/offers", label: "Deal offers", icon: "offers" },
    { href: "/admin/jobs", label: "Job moderation", icon: "jobs" },
    { href: "/admin/countries", label: "Countries", icon: "countries" },
    { href: "/admin/regulators", label: "Regulators", icon: "reports" },
    { href: "/admin/audit-logs", label: "Audit logs", icon: "audit" },
    { href: "/admin/settings", label: "Settings", icon: "settings" },
  ];
}

export default function AdminOverviewPage() {
  const { users, businesses, ndas, offers, auditLogs, resetDemoData } = useDemoStore();
  const pendingVerifications = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;
  const verifiedCount = businesses.filter((b) => b.verificationStatus === "VERIFIED").length;
  const totalAskingMid = businesses.reduce(
    (s, b) => s + (b.askingPriceMinUsd + b.askingPriceMaxUsd) / 2,
    0
  );

  const metrics = [
    { label: "Demo users", value: users.length },
    { label: "Total businesses", value: businesses.length },
    { label: "Pending verification", value: pendingVerifications },
    { label: "Verified businesses", value: verifiedCount },
    { label: "NDA requests", value: ndas.length },
    { label: "Total asking value", value: formatUsdCompact(totalAskingMid) },
  ];

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Administration Control Centre"
        subtitle="Platform governance, compliance verification, NDA monitoring, and demonstration controls."
        roleLabel="Administrator"
        navItems={getAdminNav(pendingVerifications)}
      >
        <div className="mb-6 flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              resetDemoData();
              toast.success("Demo data reset to defaults");
            }}
          >
            Reset demo state
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {metrics.map((m) => (
            <Card key={m.label} className="p-4">
              <p className="text-xs text-[var(--muted-foreground)]">{m.label}</p>
              <p className="mt-1 tabular-nums text-2xl font-semibold">{m.value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Operational queues</h2>
            <div className="mt-4 space-y-2.5 text-xs">
              <Link href="/admin/verifications" className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]">
                <span>Business &amp; licence verification queue</span>
                <Badge variant="pending">{pendingVerifications} pending</Badge>
              </Link>
              <Link href="/admin/ndas" className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]">
                <span>NDA requests &amp; active rooms</span>
                <Badge variant="sage">{ndas.length} active</Badge>
              </Link>
              <Link href="/admin/offers" className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]">
                <span>Deal pipeline &amp; indicative offers</span>
                <Badge variant="neutral">{offers.length} open</Badge>
              </Link>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold">Recent audit trail</h2>
            <div className="mt-3 space-y-2 text-xs">
              {auditLogs.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex justify-between border-b border-[var(--border)] py-1.5 last:border-0">
                  <span><span className="font-mono font-medium">{entry.action}</span> · {entry.actorEmail}</span>
                  <span className="text-[var(--muted-foreground)]">{entry.createdAt}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
