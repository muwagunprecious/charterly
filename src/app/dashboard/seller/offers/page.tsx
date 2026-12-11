import { Handshake } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../layout-data";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";
import { SellerOfferReviewControls } from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function SellerOffersPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, offers] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.offer.findMany({
      where: { listing: { business: { ownerId: user.id } } },
      include: {
        listing: { include: { business: true } },
        buyer: { select: { fullName: true, email: true, buyerProfile: true } },
        revisions: { orderBy: { revisionNumber: "desc" } },
        negotiations: {
          include: { sender: { select: { fullName: true, role: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Indicative Offers"
      subtitle="Review non-binding acquisition proposals, counter-propose terms, and manage buyer negotiations."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      {offers.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No indicative offers received yet"
          description="Buyers can submit non-binding offers directly from your listing profile."
        />
      ) : (
        <div className="space-y-4">
          {offers.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">
                    {o.listing.business.name} —{" "}
                    <span className="tabular-nums">
                      {formatUsdCompact(decimalToNumber(o.offerAmountUsd))}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Buyer: {o.buyer.buyerProfile?.entityName ?? o.buyer.fullName} ({o.buyer.email}) ·{" "}
                    {o.dealStructure.replaceAll("_", " ")} ·{" "}
                    {decimalToNumber(o.sharesSoughtPercent)}% stake · Timeline: {o.proposedTimeline}
                  </p>
                </div>
                <Badge
                  variant={
                    o.status === "ACCEPTED_FOR_DISCUSSION"
                      ? "verified"
                      : o.status === "REJECTED" || o.status === "WITHDRAWN"
                        ? "rejected"
                        : "pending"
                  }
                >
                  {o.status.replaceAll("_", " ")}
                </Badge>
              </div>

              <div className="mt-3 grid gap-3 rounded-lg bg-[var(--surface)] p-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-[var(--muted-foreground)]">
                    Funding source:
                  </span>
                  <p className="mt-0.5">{o.fundingSource}</p>
                </div>
                <div>
                  <span className="font-semibold text-[var(--muted-foreground)]">
                    Buyer background:
                  </span>
                  <p className="mt-0.5">{o.buyerBackground}</p>
                </div>
              </div>

              {o.negotiations.length > 0 ? (
                <div className="mt-3 space-y-1.5 rounded-lg border border-[var(--border)] p-3 text-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    Negotiation log ({o.revisions.length} revisions)
                  </p>
                  {o.negotiations.map((m) => (
                    <div key={m.id}>
                      <strong>{m.sender.fullName}</strong> ({m.sender.role}): {m.body}
                    </div>
                  ))}
                </div>
              ) : null}

              <SellerOfferReviewControls
                offerId={o.id}
                status={o.status}
                currentAmountUsd={decimalToNumber(o.offerAmountUsd)}
                currentShares={decimalToNumber(o.sharesSoughtPercent)}
              />
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
