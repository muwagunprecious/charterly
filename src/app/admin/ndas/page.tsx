import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { SellerNdaReviewControls } from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function AdminNdasPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, ndas] = await Promise.all([
    getAdminNavItems(),
    prisma.ndaRequest.findMany({
      include: {
        listing: { include: { business: true } },
        buyer: { select: { fullName: true, email: true } },
        signatures: { orderBy: { signedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="NDA Oversight"
      subtitle="Monitor buyer qualification requests, seller approvals, signatures, expirations, and revocations."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-4">
        {ndas.map((nda) => (
          <Card key={nda.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold">
                  {nda.buyerEntityName} → {nda.listing.business.name}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Buyer: {nda.buyer.fullName} ({nda.buyer.email}) · Jurisdiction: {nda.buyerJurisdiction}
                </p>
              </div>
              <Badge
                variant={
                  nda.status === "SIGNED_ACTIVE"
                    ? "verified"
                    : nda.status === "REJECTED" || nda.status === "REVOKED"
                      ? "rejected"
                      : "pending"
                }
              >
                {nda.status.replaceAll("_", " ")}
              </Badge>
            </div>
            <SellerNdaReviewControls
              ndaRequestId={nda.id}
              status={nda.status}
              buyerEntityName={nda.buyerEntityName}
            />
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
