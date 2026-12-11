import { FileSignature } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../layout-data";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { SellerNdaReviewControls } from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function SellerNdasPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, requests] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.ndaRequest.findMany({
      where: { listing: { business: { ownerId: user.id } } },
      include: {
        listing: { include: { business: true } },
        buyer: {
          select: {
            fullName: true,
            email: true,
            buyerProfile: true,
          },
        },
        signatures: { orderBy: { signedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Buyer NDA Requests"
      subtitle="Vet acquiring entities before approving NDA execution and confidential data room access."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      {requests.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="No NDA requests yet"
          description="Qualified buyers requesting confidential access to your listings will appear here for review."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((nda) => (
            <Card key={nda.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">
                    {nda.buyerEntityName} → {nda.listing.business.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Applicant: {nda.buyer.fullName} ({nda.buyerRoleTitle}) ·{" "}
                    {nda.buyerJurisdiction} · {nda.buyer.email}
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

              <div className="mt-3 grid gap-3 rounded-lg bg-[var(--surface)] p-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-[var(--muted-foreground)]">
                    Funding overview:
                  </span>
                  <p className="mt-0.5">{nda.fundingOverview}</p>
                </div>
                <div>
                  <span className="font-semibold text-[var(--muted-foreground)]">
                    Acquisition purpose:
                  </span>
                  <p className="mt-0.5">{nda.acquisitionPurpose}</p>
                </div>
              </div>

              {nda.signatures[0] ? (
                <p className="mt-3 text-xs text-[var(--status-verified-text)]">
                  Signed by {nda.signatures[0].signerFullName} ({nda.signatures[0].signerCapacity})
                  on {nda.signatures[0].signedAt.toLocaleString()}
                </p>
              ) : null}

              <SellerNdaReviewControls
                ndaRequestId={nda.id}
                status={nda.status}
                buyerEntityName={nda.buyerEntityName}
              />
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
