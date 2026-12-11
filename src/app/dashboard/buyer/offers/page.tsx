"use client";

import * as React from "react";
import Link from "next/link";
import { Handshake, Send } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getBuyerNav } from "../page";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export default function BuyerOffersPage() {
  const { offers, respondOffer, sendOfferMessage, notifications } = useDemoStore();
  const [msgs, setMsgs] = React.useState<Record<string, string>>({});
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="My Indicative Offers"
        subtitle="Track non-binding offer revisions, seller counter-proposals, and negotiation threads."
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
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
                    <h2 className="text-base font-semibold">{offer.businessName}</h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {offer.countryName} · {offer.dealStructure.replaceAll("_", " ")} ·{" "}
                      {offer.sharesSoughtPercent}% stake · {offer.proposedTimeline}
                    </p>
                  </div>
                  <Badge variant={offer.status === "ACCEPTED_FOR_DISCUSSION" ? "verified" : "pending"}>
                    {offer.status.replaceAll("_", " ")}
                  </Badge>
                </div>

                <div className="mt-4 space-y-1.5 rounded-lg bg-[var(--surface)] p-3 text-xs">
                  {offer.messages.map((m) => (
                    <div key={m.id}>
                      <strong>{m.senderName}</strong> ({m.senderRole}): {m.body}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <span className="tabular-nums text-xs font-semibold">
                    Offer: {formatUsdCompact(offer.offerAmountUsd)}
                  </span>
                  <div className="flex gap-2">
                    <Link href={`/businesses/${offer.businessSlug}`}>
                      <Button variant="secondary" size="sm">View listing</Button>
                    </Link>
                    {offer.status !== "WITHDRAWN" && offer.status !== "REJECTED" ? (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          respondOffer(offer.id, "WITHDRAWN", "Withdrawn by buyer");
                          toast.info("Offer withdrawn");
                        }}
                      >
                        Withdraw
                      </Button>
                    ) : null}
                  </div>
                </div>

                {offer.status !== "WITHDRAWN" && offer.status !== "REJECTED" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = msgs[offer.id]?.trim();
                      if (!text) return;
                      sendOfferMessage(offer.id, text);
                      setMsgs((p) => ({ ...p, [offer.id]: "" }));
                      toast.success("Message sent");
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <Input
                      value={msgs[offer.id] ?? ""}
                      onChange={(e) => setMsgs((p) => ({ ...p, [offer.id]: e.target.value }))}
                      placeholder="Send message to seller..."
                      className="h-9 text-xs"
                    />
                    <Button type="submit" size="sm" variant="outline">
                      <Send className="h-3.5 w-3.5" />
                      Send
                    </Button>
                  </form>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
