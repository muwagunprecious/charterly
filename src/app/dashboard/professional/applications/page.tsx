"use client";

import { Users } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { PRO_NAV } from "../page";
import { Card, EmptyState, Select } from "@/components/ui/primitives";

export default function ProfessionalApplicationsPage() {
  const { applications, updateApplicationStatus } = useDemoStore();

  return (
    <DemoRoleGate requiredRole="PROFESSIONAL" demoEmail="talent@charterlypartners.africa" label="Professional / Employer">
      <DashboardShell
        title="Candidate Applications"
        subtitle="Review compliance, risk, and M&A integration candidates."
        roleLabel="Professional / Employer"
        navItems={PRO_NAV}
      >
        {applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No candidate applications yet"
            description="Apply to any role on the /jobs board to see candidate tracking here."
          />
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <Card key={app.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">{app.fullName}</h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Applied for <strong>{app.jobTitle}</strong> · {app.email}
                    </p>
                  </div>
                  <Select
                    value={app.status}
                    onChange={(e) => {
                      updateApplicationStatus(app.id, e.target.value as typeof app.status);
                      toast.success("Candidate status updated");
                    }}
                    className="h-8 w-36 text-xs"
                  >
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under review</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="INTERVIEWING">Interviewing</option>
                    <option value="REJECTED">Declined</option>
                  </Select>
                </div>
                <p className="mt-3 rounded-lg bg-[var(--surface)] p-3 text-xs">{app.coverNote}</p>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
