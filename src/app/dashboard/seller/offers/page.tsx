"use client";

import * as React from "react";
import { Handshake } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../page";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export default function SellerOffersPage() {
  const { ndas, offers, respondOffer } = useDemoStore();
  const [counterM, setCounterM] = React.useState("8.0");
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="Indicative Offers"
        subtitle="Review non-binding acquisition proposals and counter-propose terms."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        {offers.length === 0 ? (
          <EmptyState icon={Handshake} title="No offers yet" description="Indicative offers appear here." />
        ) : (
          <div className="space-y-4">
            {offers.map((o) => (
              <Card key={o.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">
                      {o.businessName} — {formatUsdCompact(o.offerAmountUsd)}
                    </h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Buyer: {o.buyerEntityName} · {o.sharesSoughtPercent}% stake · {o.proposedTimeline}
                    </p>
                  </div>
                  <Badge variant={o.status === "ACCEPTED_FOR_DISCUSSION" ? "verified" : "pending"}>
                    {o.status.replaceAll("_", " ")}
                  </Badge>
                </div>

                <div className="mt-3 space-y-1 rounded bg-[var(--surface)] p-3 text-xs">
                  {o.messages.map((m) => (
                    <div key={m.id}>
                      <strong>{m.senderName}:</strong> {m.body}
                    </div>
                  ))}
                </div>

                {o.status !== "REJECTED" && o.status !== "WITHDRAWN" ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                    <Button
                      size="sm"
                      onClick={() => {
                        respondOffer(o.id, "ACCEPTED_FOR_DISCUSSION", "Accepted for diligence discussion.");
                        toast.success("Offer accepted for discussion");
                      }}
                    >
                      Accept for discussion
                    </Button>
                    <Input
                      type="number"
                      step="0.1"
                      value={counterM}
                      onChange={(e) => setCounterM(e.target.value)}
                      className="h-9 w-24 text-xs"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        respondOffer(
                          o.id,
                          "COUNTERED",
                          `Seller countered at $${counterM}M`,
                          Math.round(Number(counterM) * 1_000_000)
                        );
                        toast.success("Counter-proposal sent");
                      }}
                    >
                      Counter ($M)
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        respondOffer(o.id, "REJECTED", "Offer declined by seller.");
                        toast.info("Offer declined");
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
