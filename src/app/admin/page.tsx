import Link from "next/link";
import { Download } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "./layout-data";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireAuth(["ADMIN"]);
  const [
    navItems,
    totalUsers,
    listings,
    activeNdas,
    activeOffers,
    recentAudit,
  ] = await Promise.all([
    getAdminNavItems(),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.businessListing.findMany({
      where: { deletedAt: null },
      select: {
        status: true,
        verificationStatus: true,
        askingPriceMinUsd: true,
        askingPriceMaxUsd: true,
      },
    }),
    prisma.ndaRequest.count({ where: { status: { in: ["PENDING_SELLER_REVIEW", "APPROVED_AWAITING_SIGNATURE", "SIGNED_ACTIVE"] } } }),
    prisma.offer.count({ where: { status: { notIn: ["REJECTED", "WITHDRAWN"] } } }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { actor: { select: { fullName: true, email: true } } },
    }),
  ]);

  const activeListings = listings.filter((l) => l.status === "ACTIVE").length;
  const pendingVerifications = listings.filter(
    (l) => l.verificationStatus === "PENDING_VERIFICATION" || l.verificationStatus === "INFO_REQUESTED"
  ).length;
  const verifiedListings = listings.filter((l) => l.verificationStatus === "VERIFIED").length;
  const rejectedListings = listings.filter((l) => l.verificationStatus === "REJECTED").length;
  const totalAskingMid = listings.reduce(
    (sum, l) => sum + (decimalToNumber(l.askingPriceMinUsd) + decimalToNumber(l.askingPriceMaxUsd)) / 2,
    0
  );

  const metrics = [
    { label: "Registered users", value: totalUsers },
    { label: "Total businesses", value: listings.length },
    { label: "Active listings", value: activeListings },
    { label: "Pending verification", value: pendingVerifications },
    { label: "Verified businesses", value: verifiedListings },
    { label: "Rejected submissions", value: rejectedListings },
    { label: "Active NDA requests", value: activeNdas },
    { label: "Active offers", value: activeOffers },
    { label: "Total asking value", value: formatUsdCompact(totalAskingMid) },
  ];

  return (
    <DashboardShell
      title="Administration Control Centre"
      subtitle="Platform governance, compliance verification, NDA monitoring, and tamper-evident audit trails."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="mb-6 flex flex-wrap justify-end gap-2">
        <a href="/api/admin/reports?type=listings&format=csv">
          <Button variant="secondary" size="sm">
            <Download className="h-3.5 w-3.5" />
            Export listings CSV
          </Button>
        </a>
        <a href="/api/admin/reports?type=audit&format=csv">
          <Button variant="secondary" size="sm">
            <Download className="h-3.5 w-3.5" />
            Export audit log CSV
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {metrics.map((m) => (
          <Card key={m.label} className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">{m.label}</p>
            <p className="mt-1 tabular-nums text-2xl font-semibold text-[var(--foreground)]">
              {m.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold">Operational queues</h2>
          <div className="mt-4 space-y-2.5 text-xs">
            <Link
              href="/admin/verifications"
              className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]"
            >
              <span>Business & licence verification queue</span>
              <Badge variant="pending">{pendingVerifications} pending</Badge>
            </Link>
            <Link
              href="/admin/ndas"
              className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]"
            >
              <span>NDA requests & active rooms</span>
              <Badge variant="sage">{activeNdas} active</Badge>
            </Link>
            <Link
              href="/admin/offers"
              className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 hover:border-[var(--primary)]"
            >
              <span>Deal pipeline & indicative offers</span>
              <Badge variant="neutral">{activeOffers} open</Badge>
            </Link>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent audit trail</h2>
            <Link href="/admin/audit-logs" className="text-xs text-[var(--primary)] hover:underline">
              Inspect chain →
            </Link>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {recentAudit.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between border-b border-[var(--border)] py-1.5 last:border-0">
                <div>
                  <span className="font-mono font-medium">{entry.action}</span>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    {entry.actor?.email ?? "SYSTEM"} · {entry.targetType}
                  </p>
                </div>
                <span className="text-[11px] text-[var(--muted-foreground)]">
                  {entry.createdAt.toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
