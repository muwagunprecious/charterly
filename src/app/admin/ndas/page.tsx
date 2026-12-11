"use client";

import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function AdminNdasPage() {
  const { businesses, ndas, reviewNda } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="NDA Oversight"
        subtitle="Monitor buyer NDA requests, approvals, and signatures."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-4">
          {ndas.map((nda) => (
            <Card key={nda.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h2 className="font-semibold">
                  {nda.buyerEntityName} → {nda.businessName}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Buyer: {nda.buyerName} ({nda.buyerEmail}) · {nda.buyerJurisdiction}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={nda.status === "SIGNED_ACTIVE" ? "verified" : "pending"}>
                  {nda.status.replaceAll("_", " ")}
                </Badge>
                {nda.status === "SIGNED_ACTIVE" ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      reviewNda(nda.id, "REVOKE");
                      toast.warning("NDA revoked");
                    }}
                  >
                    Revoke
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
