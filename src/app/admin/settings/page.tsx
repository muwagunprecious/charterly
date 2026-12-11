"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const { businesses, resetDemoData } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Platform Configuration"
        subtitle="Frontend-only demonstration mode settings."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Application Mode</h2>
              <Badge variant="verified">Frontend Demo</Badge>
            </div>
            <p className="mt-2 text-xs text-[var(--muted-foreground)]">
              All marketplace data, NDAs, indicative offers, and job applications run client-side
              using seeded demonstration data persisted in browser localStorage.
            </p>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold">Reset Browser Demo State</h2>
            <p className="mt-2 text-xs text-[var(--muted-foreground)]">
              Restore the initial 8 listings, 8 jobs, and demonstration NDA/offer records.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                resetDemoData();
                toast.success("Demo state restored");
              }}
            >
              Reset demo data
            </Button>
          </Card>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
