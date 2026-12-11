"use client";

import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Card } from "@/components/ui/primitives";

export default function AdminDocumentsPage() {
  const { businesses } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Data Room Documents"
        subtitle="Overview of demonstration data room document checklists across listings."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {businesses.map((b) => (
            <Card key={b.id} className="p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{b.name}</h2>
                <Badge variant="sage">{b.dataRoomReadinessPct}% complete</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {b.dataRoomDocs.map((d) => (
                  <Badge key={d.id} variant={d.isAvailable ? "verified" : "neutral"}>
                    {d.title}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
