import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, offers] = await Promise.all([
    getAdminNavItems(),
    prisma.offer.findMany({
      include: {
        listing: { include: { business: { include: { country: true } } } },
        buyer: { select: { fullName: true, email: true } },
        revisions: { orderBy: { revisionNumber: "desc" } },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Deal & Indicative Offer Monitor"
      subtitle="Track non-binding indicative offers, counter-proposals, and deal structures across the marketplace."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-3">
        {offers.length === 0 ? (
          <Card className="p-6 text-sm text-[var(--muted-foreground)]">
            No indicative offers submitted yet.
          </Card>
        ) : (
          offers.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold">
                    {o.listing.business.name} —{" "}
                    <span className="tabular-nums">
                      {formatUsdCompact(decimalToNumber(o.offerAmountUsd))}
                    </span>
                  </h2>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Buyer: {o.buyer.fullName} ({o.buyer.email}) ·{" "}
                    {o.dealStructure.replaceAll("_", " ")} ·{" "}
                    {decimalToNumber(o.sharesSoughtPercent)}% stake · {o.revisions.length} revisions
                  </p>
                </div>
                <Badge variant="pending">{o.status.replaceAll("_", " ")}</Badge>
              </div>
            </Card>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
