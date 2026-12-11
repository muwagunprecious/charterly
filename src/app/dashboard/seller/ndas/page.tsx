"use client";

import { Check, Ban, FileSignature, X } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../page";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";

export default function SellerNdasPage() {
  const { ndas, offers, reviewNda } = useDemoStore();
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="Buyer NDA Requests"
        subtitle="Vet acquiring entities before approving NDA execution and confidential data room access."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        {ndas.length === 0 ? (
          <EmptyState
            icon={FileSignature}
            title="No NDA requests yet"
            description="Qualified buyers requesting confidential access appear here."
          />
        ) : (
          <div className="space-y-4">
            {ndas.map((nda) => (
              <Card key={nda.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">
                      {nda.buyerEntityName} → {nda.businessName}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {nda.buyerName} ({nda.buyerRoleTitle}) · {nda.buyerJurisdiction} · {nda.buyerEmail}
                    </p>
                  </div>
                  <Badge variant={nda.status === "SIGNED_ACTIVE" ? "verified" : "pending"}>
                    {nda.status.replaceAll("_", " ")}
                  </Badge>
                </div>

                <div className="mt-3 grid gap-3 rounded-lg bg-[var(--surface)] p-3 text-xs sm:grid-cols-2">
                  <div><strong>Funding:</strong> {nda.fundingOverview}</div>
                  <div><strong>Purpose:</strong> {nda.acquisitionPurpose}</div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {nda.status === "PENDING_SELLER_REVIEW" ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          reviewNda(nda.id, "APPROVE");
                          toast.success("NDA approved for buyer signature");
                        }}
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          reviewNda(nda.id, "REJECT");
                          toast.info("NDA declined");
                        }}
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </>
                  ) : null}
                  {nda.status === "SIGNED_ACTIVE" ? (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        reviewNda(nda.id, "REVOKE");
                        toast.warning("Access revoked");
                      }}
                    >
                      <Ban className="h-3.5 w-3.5" /> Revoke access
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
