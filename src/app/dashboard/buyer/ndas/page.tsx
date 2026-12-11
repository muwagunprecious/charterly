"use client";

import * as React from "react";
import Link from "next/link";
import { FileSignature } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getBuyerNav } from "../page";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";

export default function BuyerNdasPage() {
  const { currentUser, ndas, executeNda, notifications } = useDemoStore();
  const [signingId, setSigningId] = React.useState<string | null>(null);
  const [signerName, setSignerName] = React.useState(currentUser?.fullName ?? "David Kamau");
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="NDA & Data Room Access"
        subtitle="Track pending, seller-approved, and signed confidentiality agreements."
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
      >
        {ndas.length === 0 ? (
          <EmptyState
            icon={FileSignature}
            title="No NDA requests submitted"
            description="Request an NDA from any business profile to unlock confidential licence references."
            action={
              <Link href="/businesses">
                <Button>Browse listings</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {ndas.map((nda) => (
              <Card key={nda.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/businesses/${nda.businessSlug}`}
                        className="text-base font-semibold hover:text-[var(--primary)]"
                      >
                        {nda.businessName}
                      </Link>
                      <Badge variant="outline">{nda.countryName}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Entity: {nda.buyerEntityName} · Requested {nda.createdAt}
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

                {nda.signedBy ? (
                  <p className="mt-2 text-xs text-[var(--status-verified-text)]">
                    Executed by {nda.signedBy} on {nda.signedAt}
                  </p>
                ) : null}

                {signingId === nda.id ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                    <Input
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="Type full legal signature..."
                      className="h-9 max-w-xs text-xs"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        executeNda(nda.id, signerName);
                        setSigningId(null);
                        toast.success(`NDA signed for ${nda.businessName}. Data room unlocked.`);
                      }}
                    >
                      Confirm &amp; Sign
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {nda.status === "APPROVED_AWAITING_SIGNATURE" ? (
                      <Button size="sm" onClick={() => setSigningId(nda.id)}>
                        <FileSignature className="h-3.5 w-3.5" />
                        Execute NDA
                      </Button>
                    ) : null}
                    <Link href={`/businesses/${nda.businessSlug}`}>
                      <Button variant="outline" size="sm">
                        {nda.status === "SIGNED_ACTIVE" ? "Open Data Room" : "View Business"}
                      </Button>
                    </Link>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
