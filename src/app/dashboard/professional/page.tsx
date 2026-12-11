"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { Badge, Button, Card } from "@/components/ui/primitives";

export const PRO_NAV: DashboardNavItem[] = [
  { href: "/dashboard/professional", label: "Overview", icon: "overview" },
  { href: "/dashboard/professional/jobs", label: "Manage jobs", icon: "jobs" },
  { href: "/dashboard/professional/applications", label: "Applications", icon: "users" },
];

export default function ProfessionalOverviewPage() {
  const { currentUser, jobs, applications } = useDemoStore();

  return (
    <DemoRoleGate requiredRole="PROFESSIONAL" demoEmail="talent@charterlypartners.africa" label="Professional / Employer">
      <DashboardShell
        title="Professional & Employer Hub"
        subtitle={`Signed in as ${currentUser?.fullName ?? "Employer"} · Post compliance, risk, and M&A advisory roles or track applications.`}
        roleLabel="Professional / Employer"
        navItems={PRO_NAV}
      >
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">Open vacancies</p>
            <p className="mt-1 tabular-nums text-2xl font-semibold">{jobs.filter((j) => j.status === "OPEN").length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">Total roles</p>
            <p className="mt-1 tabular-nums text-2xl font-semibold">{jobs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">Applications</p>
            <p className="mt-1 tabular-nums text-2xl font-semibold">{applications.length}</p>
          </Card>
        </div>

        <Card className="mt-6 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Active roles</h2>
            <Link href="/dashboard/professional/jobs">
              <Button size="sm" variant="outline">Post / Manage</Button>
            </Link>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {jobs.slice(0, 5).map((j) => (
              <div key={j.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
                <div>
                  <p className="font-semibold">{j.title}</p>
                  <p className="text-[var(--muted-foreground)]">{j.companyName} · {j.locationLabel}</p>
                </div>
                <Badge variant="sage">{j.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </DashboardShell>
    </DemoRoleGate>
  );
}
