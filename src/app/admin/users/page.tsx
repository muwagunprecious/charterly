"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Card } from "@/components/ui/primitives";

export default function AdminUsersPage() {
  const { users, businesses } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="User Management & KYC/KYB"
        subtitle="Demonstration sandbox accounts and onboarding roles."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{u.fullName}</span>
                  <Badge variant="sage">{u.role}</Badge>
                  <Badge variant="verified">{u.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {u.email} · {u.companyName} · KYC: {u.kycStatus}
                </p>
              </div>
              <span className="text-xs text-[var(--muted-foreground)]">Joined {u.createdAt}</span>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
