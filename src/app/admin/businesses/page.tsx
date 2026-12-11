import Link from "next/link";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange } from "@/lib/utils";
import { AdminListingModerationButtons } from "@/components/dashboards/admin-clients";

export const dynamic = "force-dynamic";

export default async function AdminBusinessesPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, listings, reports] = await Promise.all([
    getAdminNavItems(),
    prisma.businessListing.findMany({
      where: { deletedAt: null },
      include: { business: { include: { country: true, category: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.report.findMany({
      where: { status: "OPEN" },
      include: {
        listing: { include: { business: true } },
        reporter: { select: { email: true } },
      },
    }),
  ]);

  return (
    <DashboardShell
      title="Marketplace Moderation"
      subtitle="Feature high-readiness listings, suspend non-compliant listings, and review user reports."
      roleLabel="Administrator"
      navItems={navItems}
    >
      {reports.length > 0 ? (
        <Card className="mb-6 border-amber-300 bg-[var(--status-pending-bg)] p-4">
          <h2 className="text-sm font-semibold text-[var(--status-pending-text)]">
            Open compliance reports ({reports.length})
          </h2>
          <div className="mt-2 space-y-2 text-xs">
            {reports.map((r) => (
              <div key={r.id} className="rounded bg-[var(--surface-elevated)] p-2.5">
                <strong>{r.listing.business.name}</strong> — {r.reason} (reported by{" "}
                {r.reporter.email}): {r.details}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="space-y-3">
        {listings.map((l) => (
          <Card key={l.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/businesses/${l.business.slug}`}
                  className="font-semibold hover:text-[var(--primary)]"
                >
                  {l.business.name}
                </Link>
                <Badge variant="outline">{l.business.country.name}</Badge>
                <Badge variant="neutral">{l.status}</Badge>
                {l.featured ? <Badge variant="sage">Featured</Badge> : null}
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {l.business.category.name} ·{" "}
                {formatAskingRange(
                  decimalToNumber(l.askingPriceMinUsd),
                  decimalToNumber(l.askingPriceMaxUsd)
                )}{" "}
                · Data room {l.dataRoomReadinessPct}%
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <VerificationBadge status={l.verificationStatus} />
              <AdminListingModerationButtons
                businessId={l.businessId}
                featured={l.featured}
                status={l.status}
              />
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
