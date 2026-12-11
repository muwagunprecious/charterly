import Link from "next/link";
import { Handshake } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "../layout-data";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { BuyerOfferActions } from "@/components/dashboards/buyer-clients";

export const dynamic = "force-dynamic";

export default async function BuyerOffersPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, offers] = await Promise.all([
    getBuyerNavItems(user.id),
    prisma.offer.findMany({
      where: { buyerId: user.id },
      include: {
        listing: { include: { business: { include: { country: true } } } },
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
      title="My Indicative Offers"
      subtitle="Track non-binding offer revisions, seller counter-proposals, and negotiation threads."
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      {offers.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No indicative offers submitted"
          description="Submit a non-binding indicative offer from any business profile page."
          action={
            <Link href="/businesses">
              <Button>Explore opportunities</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <Card key={offer.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">{offer.listing.business.name}</h2>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {offer.listing.business.country.name} ·{" "}
                    {offer.dealStructure.replaceAll("_", " ")} ·{" "}
                    {decimalToNumber(offer.sharesSoughtPercent)}% stake · Timeline:{" "}
                    {offer.proposedTimeline}
                  </p>
                </div>
                <Badge
                  variant={
                    offer.status === "ACCEPTED_FOR_DISCUSSION"
                      ? "verified"
                      : offer.status === "REJECTED" || offer.status === "WITHDRAWN"
                        ? "rejected"
                        : "pending"
                  }
                >
                  {offer.status.replaceAll("_", " ")}
                </Badge>
              </div>

              {/* Negotiation Timeline */}
              {offer.negotiations.length > 0 ? (
                <div className="mt-4 space-y-2 rounded-lg bg-[var(--surface)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    Negotiation thread & revisions ({offer.revisions.length})
                  </p>
                  {offer.negotiations.map((msg) => (
                    <div key={msg.id} className="text-xs">
                      <span className="font-semibold">{msg.sender.fullName}</span>{" "}
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        ({msg.sender.role} · {msg.createdAt.toLocaleDateString()}):
                      </span>{" "}
                      <span>{msg.body}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              <BuyerOfferActions
                offerId={offer.id}
                status={offer.status}
                offerAmountUsd={decimalToNumber(offer.offerAmountUsd)}
                slug={offer.listing.business.slug}
                businessName={offer.listing.business.name}
              />
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
