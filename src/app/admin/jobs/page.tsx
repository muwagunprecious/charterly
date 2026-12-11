"use client";

import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function AdminJobsPage() {
  const { businesses, jobs, toggleJobStatus } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Job Moderation"
        subtitle="Monitor employer vacancies across licensed finance."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {jobs.map((j) => (
            <Card key={j.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{j.title}</span>
                  <Badge variant={j.status === "OPEN" ? "verified" : "neutral"}>{j.status}</Badge>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {j.companyName} · {j.locationLabel} · {j.salaryDisplay}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  toggleJobStatus(j.id);
                  toast.success("Job status updated");
                }}
              >
                {j.status === "OPEN" ? "Close" : "Reopen"}
              </Button>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
