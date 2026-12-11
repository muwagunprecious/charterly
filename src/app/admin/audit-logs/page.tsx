"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Card } from "@/components/ui/primitives";

export default function AdminAuditLogsPage() {
  const { businesses, auditLogs } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Demo Audit Logs"
        subtitle="In-session record of demonstration NDA, listing, and offer events."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Action</th>
                <th className="p-3">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {auditLogs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3">{l.createdAt}</td>
                  <td className="p-3">{l.actorEmail} ({l.actorRole})</td>
                  <td className="p-3 font-mono font-medium">{l.action}</td>
                  <td className="p-3">{l.targetType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </DashboardShell>
    </DemoRoleGate>
  );
}
