"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card, Input, VerificationBadge } from "@/components/ui/primitives";

export default function AdminVerificationsPage() {
  const { businesses, verifyBusiness } = useDemoStore();
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Business & Regulatory Verifications"
        subtitle="Audit seller-submitted licence references and compliance standing."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-4">
          {businesses.map((b) => (
            <Card key={b.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{b.name}</h2>
                    <Badge variant="outline">{b.countryName}</Badge>
                    <Badge variant="neutral">Demo data</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Legal entity: {b.legalName} · Regulator: {b.regulatorName} · Ref:{" "}
                    <span className="font-mono">{b.licenceReference}</span>
                  </p>
                </div>
                <VerificationBadge status={b.verificationStatus} />
              </div>

              <p className="mt-2 text-xs text-[var(--muted-foreground)]">{b.verificationSummary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                <Input
                  value={notes[b.id] ?? ""}
                  onChange={(e) => setNotes((p) => ({ ...p, [b.id]: e.target.value }))}
                  placeholder="Compliance note..."
                  className="h-9 max-w-xs text-xs"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    verifyBusiness(
                      b.id,
                      "VERIFIED",
                      notes[b.id]?.trim() ||
                        "Checked: Corporate registration, Licence standing, Financial records."
                    );
                    toast.success(`${b.name} verified`);
                  }}
                >
                  <Check className="h-3.5 w-3.5" /> Approve &amp; Verify
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    verifyBusiness(
                      b.id,
                      "INFO_REQUESTED",
                      notes[b.id]?.trim() || "Additional documentation requested."
                    );
                    toast.info("Info requested");
                  }}
                >
                  Request docs
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    verifyBusiness(b.id, "REJECTED", notes[b.id]?.trim() || "Verification declined.");
                    toast.warning("Listing rejected");
                  }}
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
